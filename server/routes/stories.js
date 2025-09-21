const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const { SuccessStory, Notification } = require('../models/Social');
const GamificationService = require('../services/GamificationService');

// GET /success-stories - Get all success stories
router.get('/success-stories', auth, async (req, res) => {
  try {
    const { page = 1, limit = 12, industry, featured } = req.query;
    const skip = (page - 1) * limit;

    let query = { isApproved: true };
    
    if (industry) {
      query.industry = { $regex: industry, $options: 'i' };
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    const stories = await SuccessStory.find(query)
      .populate('author', 'firstName lastName')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalStories = await SuccessStory.countDocuments(query);

    // Get user's liked stories
    const userLikedStories = stories.filter(story => 
      story.likes.includes(req.user.userId)
    ).map(story => story._id.toString());

    const formattedStories = stories.map(story => ({
      id: story._id,
      title: story.title,
      story: story.story.substring(0, 300) + (story.story.length > 300 ? '...' : ''),
      author: story.author,
      previousRole: story.previousRole,
      currentRole: story.currentRole,
      industry: story.industry,
      transitionTimeframe: story.transitionTimeframe,
      skillsLearned: story.skillsLearned,
      likesCount: story.likesCount,
      commentsCount: story.commentsCount,
      isLiked: userLikedStories.includes(story._id.toString()),
      isFeatured: story.isFeatured,
      images: story.images,
      createdAt: story.createdAt
    }));

    res.json({
      success: true,
      data: {
        stories: formattedStories,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalStories / limit),
          totalStories,
          hasMore: skip + stories.length < totalStories
        }
      }
    });
  } catch (error) {
    console.error('Error getting success stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get success stories',
      error: error.message
    });
  }
});

// GET /success-stories/:storyId - Get specific success story
router.get('/success-stories/:storyId', auth, async (req, res) => {
  try {
    const { storyId } = req.params;

    const story = await SuccessStory.findById(storyId)
      .populate('author', 'firstName lastName')
      .populate('comments.author', 'firstName lastName');

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    if (!story.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Story is pending approval'
      });
    }

    const isLiked = story.likes.includes(req.user.userId);

    res.json({
      success: true,
      data: {
        story: {
          ...story.toObject(),
          isLiked
        }
      }
    });
  } catch (error) {
    console.error('Error getting success story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get success story',
      error: error.message
    });
  }
});

// POST /success-stories - Create new success story
router.post('/success-stories', [
  auth,
  body('title').isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('story').isLength({ min: 50, max: 2000 }).withMessage('Story must be 50-2000 characters'),
  body('previousRole').optional().isLength({ max: 100 }),
  body('currentRole').isLength({ min: 2, max: 100 }).withMessage('Current role is required'),
  body('industry').optional().isLength({ max: 100 }),
  body('transitionTimeframe').optional().isLength({ max: 50 }),
  body('skillsLearned').optional().isArray(),
  body('resourcesUsed').optional().isArray(),
  body('platformFeatures').optional().isArray()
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

    const {
      title,
      story,
      previousRole,
      currentRole,
      industry,
      transitionTimeframe,
      skillsLearned,
      resourcesUsed,
      platformFeatures,
      images
    } = req.body;

    const successStory = new SuccessStory({
      title,
      story,
      author: req.user.userId,
      previousRole,
      currentRole,
      industry,
      transitionTimeframe,
      skillsLearned: skillsLearned || [],
      resourcesUsed: resourcesUsed || [],
      platformFeatures: platformFeatures || [],
      images: images || []
    });

    await successStory.save();

    // Award points for sharing success story
    await GamificationService.awardPoints(
      req.user.userId, 
      50, 
      'social', 
      'Success story shared'
    );

    // Create activity feed entry
    await GamificationService.createActivityFeed(
      req.user.userId,
      'success_story_shared',
      'Success Story Shared',
      `Shared their career success story: "${title}"`,
      { successStoryId: successStory._id }
    );

    res.status(201).json({
      success: true,
      message: 'Success story submitted for review',
      data: {
        story: {
          _id: successStory._id,
          id: successStory._id,
          title: successStory.title,
          story: successStory.story,
          author: successStory.author,
          previousRole: successStory.previousRole,
          currentRole: successStory.currentRole,
          industry: successStory.industry,
          transitionTimeframe: successStory.transitionTimeframe,
          skillsLearned: successStory.skillsLearned,
          resourcesUsed: successStory.resourcesUsed,
          platformFeatures: successStory.platformFeatures,
          images: successStory.images,
          createdAt: successStory.createdAt,
          updatedAt: successStory.updatedAt,
          likes: 0,
          comments: []
        }
      }
    });
  } catch (error) {
    console.error('Error creating success story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create success story',
      error: error.message
    });
  }
});

// POST /success-stories/:storyId/like - Like/unlike a success story
router.post('/success-stories/:storyId/like', auth, async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId;

    const story = await SuccessStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    const isLiked = story.likes.includes(userId);
    
    if (isLiked) {
      // Unlike
      story.likes.pull(userId);
      story.likesCount = Math.max(0, story.likesCount - 1);
    } else {
      // Like
      story.likes.push(userId);
      story.likesCount += 1;

      // Award points for engagement
      await GamificationService.awardPoints(userId, 2, 'social', 'Success story liked');
    }

    await story.save();

    res.json({
      success: true,
      message: isLiked ? 'Story unliked' : 'Story liked',
      data: {
        isLiked: !isLiked,
        likesCount: story.likesCount
      }
    });
  } catch (error) {
    console.error('Error liking success story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like success story',
      error: error.message
    });
  }
});

// POST /success-stories/:storyId/comment - Add comment to success story
router.post('/success-stories/:storyId/comment', [
  auth,
  body('content').isLength({ min: 5, max: 500 }).withMessage('Comment must be 5-500 characters')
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

    const { storyId } = req.params;
    const { content } = req.body;

    const story = await SuccessStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    const comment = {
      author: req.user.userId,
      content,
      createdAt: new Date()
    };

    story.comments.push(comment);
    story.commentsCount += 1;
    await story.save();

    // Award points for engagement
    await GamificationService.awardPoints(
      req.user.userId, 
      5, 
      'social', 
      'Comment on success story'
    );

    // Populate the new comment
    const populatedStory = await SuccessStory.findById(storyId)
      .populate('comments.author', 'firstName lastName');
    
    const newComment = populatedStory.comments[populatedStory.comments.length - 1];

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: newComment
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    });
  }
});

// GET /my-stories - Get user's success stories
router.get('/my-stories', auth, async (req, res) => {
  try {
    const stories = await SuccessStory.find({ author: req.user.userId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        stories
      }
    });
  } catch (error) {
    console.error('Error getting user stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get your stories',
      error: error.message
    });
  }
});

module.exports = router;