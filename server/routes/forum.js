const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const { 
  ForumCategory, 
  ForumTopic, 
  ForumReply, 
  SuccessStory,
  defaultForumCategories 
} = require('../models/Social');
const GamificationService = require('../services/GamificationService');

// GET /categories - Get all forum categories
router.get('/categories', auth, async (req, res) => {
  try {
    let categories = await ForumCategory.find({ isActive: true })
      .sort({ name: 1 });

    // Initialize default categories if none exist
    if (categories.length === 0) {
      await ForumCategory.insertMany(defaultForumCategories);
      categories = await ForumCategory.find({ isActive: true }).sort({ name: 1 });
    }

    // Get recent activity for each category
    const categoriesWithActivity = await Promise.all(
      categories.map(async (category) => {
        const recentTopics = await ForumTopic.find({ category: category._id })
          .sort({ lastActivity: -1 })
          .limit(3)
          .populate('author', 'firstName lastName');

        return {
          ...category.toObject(),
          recentTopics: recentTopics.map(topic => ({
            id: topic._id,
            title: topic.title,
            author: topic.author,
            lastActivity: topic.lastActivity,
            repliesCount: topic.repliesCount,
            type: topic.type
          }))
        };
      })
    );

    res.json({
      success: true,
      data: {
        categories: categoriesWithActivity
      }
    });
  } catch (error) {
    console.error('Error getting forum categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get forum categories',
      error: error.message
    });
  }
});

// GET /topics - Get topics (with filtering)
router.get('/topics', auth, async (req, res) => {
  try {
    const { 
      category, 
      type, 
      tags, 
      search, 
      sort = 'recent', 
      page = 1, 
      limit = 20 
    } = req.query;

    const skip = (page - 1) * limit;
    let query = {};
    let sortQuery = {};

    // Build query filters
    if (category) {
      query.category = category;
    }

    if (type) {
      query.type = type;
    }

    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort query
    switch (sort) {
      case 'recent':
        sortQuery = { lastActivity: -1 };
        break;
      case 'popular':
        sortQuery = { likesCount: -1, views: -1 };
        break;
      case 'replies':
        sortQuery = { repliesCount: -1 };
        break;
      case 'oldest':
        sortQuery = { createdAt: 1 };
        break;
      default:
        sortQuery = { lastActivity: -1 };
    }

    const topics = await ForumTopic.find(query)
      .populate('author', 'firstName lastName')
      .populate('category', 'name icon color')
      .sort(sortQuery)
      .skip(skip)
      .limit(parseInt(limit));

    const totalTopics = await ForumTopic.countDocuments(query);

    // Get user's liked topics
    const userLikedTopics = topics.filter(topic => 
      topic.likes.includes(req.user.userId)
    ).map(topic => topic._id.toString());

    const formattedTopics = topics.map(topic => ({
      id: topic._id,
      title: topic.title,
      content: topic.content.substring(0, 200) + (topic.content.length > 200 ? '...' : ''),
      author: topic.author,
      category: topic.category,
      type: topic.type,
      tags: topic.tags,
      views: topic.views,
      likesCount: topic.likesCount,
      repliesCount: topic.repliesCount,
      isPinned: topic.isPinned,
      isClosed: topic.isClosed,
      isResolved: topic.isResolved,
      isLiked: userLikedTopics.includes(topic._id.toString()),
      lastActivity: topic.lastActivity,
      createdAt: topic.createdAt
    }));

    res.json({
      success: true,
      data: {
        topics: formattedTopics,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalTopics / limit),
          totalTopics,
          hasMore: skip + topics.length < totalTopics
        },
        filters: {
          category,
          type,
          tags,
          search,
          sort
        }
      }
    });
  } catch (error) {
    console.error('Error getting forum topics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get forum topics',
      error: error.message
    });
  }
});

// POST /topics - Create new topic
router.post('/topics', [
  auth,
  body('title').isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('content').isLength({ min: 10, max: 5000 }).withMessage('Content must be 10-5000 characters'),
  body('category').isMongoId().withMessage('Valid category ID required'),
  body('type').isIn(['question', 'discussion', 'advice', 'success_story', 'resource']),
  body('tags').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, content, category, type, tags } = req.body;

    // Verify category exists
    const categoryExists = await ForumCategory.findById(category);
    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category'
      });
    }

    const topic = new ForumTopic({
      title,
      content,
      author: req.user.userId,
      category,
      type,
      tags: tags || [],
      lastActivity: new Date()
    });

    await topic.save();

    // Update category counts
    await ForumCategory.findByIdAndUpdate(category, {
      $inc: { topicsCount: 1 },
      lastActivity: new Date()
    });

    // Award points for forum participation
    await GamificationService.awardPoints(
      req.user.userId, 
      15, 
      'social', 
      'Forum topic created'
    );

    // Create activity feed entry
    await GamificationService.createActivityFeed(
      req.user.userId,
      'forum_post_created',
      'New Forum Post',
      `Posted "${title}" in the forum`,
      { forumTopicId: topic._id }
    );

    // Populate and return the created topic
    const populatedTopic = await ForumTopic.findById(topic._id)
      .populate('author', 'firstName lastName')
      .populate('category', 'name icon color');

    res.status(201).json({
      success: true,
      message: 'Topic created successfully',
      data: populatedTopic
    });
  } catch (error) {
    console.error('Error creating forum topic:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create topic',
      error: error.message
    });
  }
});

// GET /topics/:topicId - Get specific topic with replies
router.get('/topics/:topicId', auth, async (req, res) => {
  try {
    const { topicId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const topic = await ForumTopic.findById(topicId)
      .populate('author', 'firstName lastName')
      .populate('category', 'name icon color')
      .populate('bestAnswer');

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Increment view count
    await ForumTopic.findByIdAndUpdate(topicId, { $inc: { views: 1 } });

    // Get replies
    const replies = await ForumReply.find({ topic: topicId })
      .populate('author', 'firstName lastName')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalReplies = await ForumReply.countDocuments({ topic: topicId });

    // Check if user has liked the topic
    const isLiked = topic.likes.includes(req.user.userId);

    // Get user's liked replies
    const userLikedReplies = replies.filter(reply => 
      reply.likes.includes(req.user.userId)
    ).map(reply => reply._id.toString());

    const formattedReplies = replies.map(reply => ({
      id: reply._id,
      content: reply.content,
      author: reply.author,
      likesCount: reply.likesCount,
      isLiked: userLikedReplies.includes(reply._id.toString()),
      isBestAnswer: reply.isBestAnswer,
      isHelpful: reply.isHelpful,
      helpfulVotes: reply.helpfulVotes,
      createdAt: reply.createdAt,
      updatedAt: reply.updatedAt
    }));

    res.json({
      success: true,
      data: {
        topic: {
          ...topic.toObject(),
          isLiked,
          views: topic.views + 1 // Include the new view
        },
        replies: formattedReplies,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalReplies / limit),
          totalReplies,
          hasMore: skip + replies.length < totalReplies
        }
      }
    });
  } catch (error) {
    console.error('Error getting forum topic:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get topic',
      error: error.message
    });
  }
});

// POST /topics/:topicId/replies - Add reply to topic
router.post('/topics/:topicId/replies', [
  auth,
  body('content').isLength({ min: 5, max: 3000 }).withMessage('Reply must be 5-3000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { topicId } = req.params;
    const { content, parentReply } = req.body;

    const topic = await ForumTopic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    if (topic.isClosed) {
      return res.status(403).json({
        success: false,
        message: 'This topic is closed for replies'
      });
    }

    const reply = new ForumReply({
      content,
      author: req.user.userId,
      topic: topicId,
      parentReply: parentReply || null
    });

    await reply.save();

    // Update topic counts and last activity
    await ForumTopic.findByIdAndUpdate(topicId, {
      $inc: { repliesCount: 1 },
      lastActivity: new Date()
    });

    // Update category counts
    await ForumCategory.findByIdAndUpdate(topic.category, {
      $inc: { postsCount: 1 },
      lastActivity: new Date()
    });

    // Award points for forum participation
    await GamificationService.awardPoints(
      req.user.userId, 
      10, 
      'social', 
      'Forum reply posted'
    );

    // Send notification to topic author (if not replying to own post)
    if (topic.author.toString() !== req.user.userId) {
      await GamificationService.sendNotification(
        topic.author,
        'forum_reply',
        'New Reply on Your Post',
        `Someone replied to your topic "${topic.title}"`,
        `/forum/topics/${topicId}`
      );
    }

    // Populate and return the created reply
    const populatedReply = await ForumReply.findById(reply._id)
      .populate('author', 'firstName lastName');

    res.status(201).json({
      success: true,
      message: 'Reply posted successfully',
      data: populatedReply
    });
  } catch (error) {
    console.error('Error posting forum reply:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to post reply',
      error: error.message
    });
  }
});

// POST /topics/:topicId/like - Like/unlike a topic
router.post('/topics/:topicId/like', auth, async (req, res) => {
  try {
    const { topicId } = req.params;
    const userId = req.user.userId;

    const topic = await ForumTopic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    const isLiked = topic.likes.includes(userId);
    
    if (isLiked) {
      // Unlike
      topic.likes.pull(userId);
      topic.likesCount = Math.max(0, topic.likesCount - 1);
    } else {
      // Like
      topic.likes.push(userId);
      topic.likesCount += 1;

      // Send notification to topic author (if not liking own post)
      if (topic.author.toString() !== userId) {
        await GamificationService.sendNotification(
          topic.author,
          'forum_like',
          'Someone Liked Your Post',
          `Your topic "${topic.title}" received a like!`,
          `/forum/topics/${topicId}`
        );
      }

      // Award points for engagement
      await GamificationService.awardPoints(userId, 2, 'social', 'Forum post liked');
    }

    await topic.save();

    res.json({
      success: true,
      message: isLiked ? 'Topic unliked' : 'Topic liked',
      data: {
        isLiked: !isLiked,
        likesCount: topic.likesCount
      }
    });
  } catch (error) {
    console.error('Error liking topic:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like topic',
      error: error.message
    });
  }
});

// POST /replies/:replyId/like - Like/unlike a reply
router.post('/replies/:replyId/like', auth, async (req, res) => {
  try {
    const { replyId } = req.params;
    const userId = req.user.userId;

    const reply = await ForumReply.findById(replyId);
    if (!reply) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    const isLiked = reply.likes.includes(userId);
    
    if (isLiked) {
      // Unlike
      reply.likes.pull(userId);
      reply.likesCount = Math.max(0, reply.likesCount - 1);
    } else {
      // Like
      reply.likes.push(userId);
      reply.likesCount += 1;

      // Award points for engagement
      await GamificationService.awardPoints(userId, 1, 'social', 'Forum reply liked');
    }

    await reply.save();

    res.json({
      success: true,
      message: isLiked ? 'Reply unliked' : 'Reply liked',
      data: {
        isLiked: !isLiked,
        likesCount: reply.likesCount
      }
    });
  } catch (error) {
    console.error('Error liking reply:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like reply',
      error: error.message
    });
  }
});

// POST /topics/:topicId/best-answer/:replyId - Mark reply as best answer
router.post('/topics/:topicId/best-answer/:replyId', auth, async (req, res) => {
  try {
    const { topicId, replyId } = req.params;

    const topic = await ForumTopic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Only topic author can mark best answer
    if (topic.author.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the topic author can mark best answers'
      });
    }

    const reply = await ForumReply.findById(replyId);
    if (!reply || reply.topic.toString() !== topicId) {
      return res.status(404).json({
        success: false,
        message: 'Reply not found'
      });
    }

    // Remove previous best answer
    if (topic.bestAnswer) {
      await ForumReply.findByIdAndUpdate(topic.bestAnswer, { isBestAnswer: false });
    }

    // Set new best answer
    reply.isBestAnswer = true;
    await reply.save();

    topic.bestAnswer = replyId;
    topic.isResolved = true;
    await topic.save();

    // Award points to reply author
    await GamificationService.awardPoints(
      reply.author, 
      25, 
      'social', 
      'Best answer selected'
    );

    res.json({
      success: true,
      message: 'Best answer marked successfully',
      data: {
        bestAnswerId: replyId,
        isResolved: true
      }
    });
  } catch (error) {
    console.error('Error marking best answer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark best answer',
      error: error.message
    });
  }
});

// GET /my-topics - Get user's forum topics
router.get('/my-topics', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const topics = await ForumTopic.find({ author: req.user.userId })
      .populate('category', 'name icon color')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalTopics = await ForumTopic.countDocuments({ author: req.user.userId });

    res.json({
      success: true,
      data: {
        topics,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalTopics / limit),
          totalTopics,
          hasMore: skip + topics.length < totalTopics
        }
      }
    });
  } catch (error) {
    console.error('Error getting user topics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get your topics',
      error: error.message
    });
  }
});

// POST /posts - Create a new forum post (alias for /topics)
router.post('/posts', [
  auth,
  body('title').trim().isLength({ min: 5, max: 200 }),
  body('content').trim().isLength({ min: 10, max: 2000 }),
  body('category').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { title, content, category, tags } = req.body;

    // Check if category exists or use default
    let categoryId = category;
    if (typeof category === 'string') {
      // If category is a string name, find the category ID
      const categoryDoc = await ForumCategory.findOne({ name: category });
      if (categoryDoc) {
        categoryId = categoryDoc._id;
      } else {
        // Use the first available category as fallback
        const firstCategory = await ForumCategory.findOne();
        if (firstCategory) {
          categoryId = firstCategory._id;
        } else {
          return res.status(400).json({
            success: false,
            message: 'No forum categories available'
          });
        }
      }
    }

    const newTopic = new ForumTopic({
      title,
      content,
      author: req.user.userId,
      category: categoryId,
      tags: tags || []
    });

    await newTopic.save();
    await newTopic.populate('author', 'firstName lastName');

    res.status(201).json({
      success: true,
      message: 'Forum post created successfully',
      data: {
        post: {
          _id: newTopic._id,
          id: newTopic._id,
          title: newTopic.title,
          content: newTopic.content,
          author: newTopic.author,
          category: newTopic.category,
          tags: newTopic.tags,
          createdAt: newTopic.createdAt,
          updatedAt: newTopic.updatedAt,
          repliesCount: 0,
          likes: 0,
          views: 0
        }
      }
    });
  } catch (error) {
    console.error('Error creating forum post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create forum post'
    });
  }
});

// GET /posts - Get forum posts (alias for /topics)
router.get('/posts', auth, async (req, res) => {
  try {
    const { 
      category, 
      search,
      limit = 20, 
      offset = 0, 
      sortBy = 'lastActivity',
      order = 'desc',
      tag 
    } = req.query;

    let filter = {};
    
    // Handle category filtering - category can be either ObjectId or name
    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        // Category is already an ObjectId
        filter.category = category;
      } else {
        // Category is a name, need to find the ObjectId
        const categoryDoc = await ForumCategory.findOne({ name: category });
        if (categoryDoc) {
          filter.category = categoryDoc._id;
        } else {
          // If category doesn't exist, return empty results
          return res.json({
            success: true,
            data: {
              posts: [],
              pagination: {
                total: 0,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: false
              }
            }
          });
        }
      }
    }
    
    // Handle search filtering
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Handle tag filtering
    if (tag) {
      filter.tags = { $in: [tag] };
    }

    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;

    const topics = await ForumTopic.find(filter)
      .populate('author', 'firstName lastName')
      .populate('category', 'name color')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .lean();

    const totalTopics = await ForumTopic.countDocuments(filter);

    res.json({
      success: true,
      data: {
        posts: topics,
        pagination: {
          total: totalTopics,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: (parseInt(offset) + parseInt(limit)) < totalTopics
        }
      }
    });
  } catch (error) {
    console.error('Error getting forum posts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get forum posts',
      error: error.message
    });
  }
});

// GET /posts/:postId - Get individual forum post
router.get('/posts/:postId', auth, async (req, res) => {
  try {
    const { postId } = req.params;

    const topic = await ForumTopic.findById(postId)
      .populate('author', 'firstName lastName')
      .populate('category', 'name color')
      .lean();

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Forum post not found'
      });
    }

    res.json({
      success: true,
      data: topic
    });
  } catch (error) {
    console.error('Error getting forum post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get forum post'
    });
  }
});

// POST /posts/:postId/like - Like a forum post
router.post('/posts/:postId/like', auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.userId;

    const topic = await ForumTopic.findById(postId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Forum post not found'
      });
    }

    const hasLiked = topic.likes.includes(userId);
    
    if (hasLiked) {
      // Unlike
      topic.likes = topic.likes.filter(id => id.toString() !== userId.toString());
      topic.likesCount = Math.max(0, topic.likesCount - 1);
    } else {
      // Like
      topic.likes.push(userId);
      topic.likesCount += 1;
    }

    await topic.save();

    res.json({
      success: true,
      action: hasLiked ? 'unliked' : 'liked',
      likesCount: topic.likesCount
    });
  } catch (error) {
    console.error('Error liking forum post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like forum post'
    });
  }
});

module.exports = router;