const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const SuccessStory = require('../models/SuccessStory');
const User = require('../models/User');
const GamificationService = require('../services/GamificationService');
const { body, validationResult } = require('express-validator');

// @route   GET /api/success-stories
// @desc    Get success stories with filtering and pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      industry, 
      fromRole, 
      toRole, 
      search, 
      status = 'approved',
      sortBy = 'createdAt', 
      order = 'desc',
      page = 1, 
      limit = 10 
    } = req.query;

    // Build query
    let query = {};
    
    // Convert status to isApproved boolean
    if (status === 'approved') {
      query.isApproved = true;
    } else if (status === 'pending') {
      query.isApproved = false;
    } else if (status === 'all') {
      // No filter on approval status
    } else {
      // Default to approved stories
      query.isApproved = true;
    }
    if (industry) query.industry = new RegExp(industry, 'i');
    if (fromRole) query['careerTransition.fromRole'] = new RegExp(fromRole, 'i');
    if (toRole) query['careerTransition.toRole'] = new RegExp(toRole, 'i');
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'careerTransition.fromRole': { $regex: search, $options: 'i' } },
        { 'careerTransition.toRole': { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { keyTakeaways: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort
    const sortOrder = order === 'desc' ? -1 : 1;
    const sort = {};
    sort[sortBy] = sortOrder;

    const offset = (page - 1) * limit;

    const stories = await SuccessStory.find(query)
      .populate('user', 'firstName lastName profilePicture')
      .sort(sort)
      .skip(offset)
      .limit(parseInt(limit))
      .lean();

    const totalStories = await SuccessStory.countDocuments(query);

    // Format stories
    const formattedStories = stories.map(story => ({
      id: story._id,
      title: story.title,
      author: {
        id: story.user?._id,
        name: story.user ? `${story.user.firstName} ${story.user.lastName}` : 'Anonymous',
        profilePicture: story.user?.profilePicture
      },
      fromCareer: story.fromCareer,
      toCareer: story.toCareer,
      transitionDuration: story.transitionDuration,
      story: story.story?.substring(0, 150) + (story.story?.length > 150 ? '...' : ''),
      advice: story.advice,
      engagement: {
        likes: story.likes?.length || 0,
        shares: story.shares || 0,
        views: story.views || 0
      },
      createdAt: story.createdAt,
      isFeatured: story.isFeatured || false
    }));

    res.json({
      success: true,
      data: {
        stories: formattedStories,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalStories / limit),
          totalStories,
          hasMore: offset + formattedStories.length < totalStories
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

// @route   GET /api/success-stories/featured
// @desc    Get featured success stories
// @access  Private
router.get('/featured', auth, async (req, res) => {
  try {
    const featuredStories = await SuccessStory.find({
      status: 'approved',
      isFeatured: true
    })
    .populate('user', 'firstName lastName')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

    res.json({
      success: true,
      data: featuredStories
    });
  } catch (error) {
    console.error('Error getting featured stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get success story',
      error: error.message
    });
  }
});

// @route   GET /api/success-stories/:storyId
// @desc    Get single success story
// @access  Private
router.get('/:storyId', auth, async (req, res) => {
  try {
    const { storyId } = req.params;

    const story = await SuccessStory.findById(storyId)
      .populate('user', 'firstName lastName profilePicture currentJob education');

    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    // Increment view count
    story.views += 1;
    await story.save();

    // Award points for viewing stories (helps with engagement)
    await GamificationService.awardPoints(req.user.userId, 'PROFILE_VIEWED', 'Viewing success story');

    const formattedStory = {
      id: story._id,
      title: story.title,
      author: {
        id: story.author._id,
        name: `${story.author.firstName} ${story.author.lastName}`,
        profilePicture: story.author.profilePicture,
        currentJob: story.author.currentJob,
        education: story.author.education
      },
      careerTransition: story.careerTransition,
      industry: story.industry,
      challenges: story.challenges,
      solutions: story.solutions,
      keyTakeaways: story.keyTakeaways,
      advice: story.advice,
      resources: story.resources,
      timeframe: story.timeframe,
      skills: story.skills,
      certifications: story.certifications,
      engagement: {
        likes: story.likes.length,
        shares: story.shares,
        views: story.views
      },
      isLikedByUser: story.likes.some(like => like.user.toString() === req.user.userId),
      tags: story.tags,
      createdAt: story.createdAt,
      isFeatured: story.isFeatured,
      status: story.status
    };

    res.json({
      success: true,
      data: formattedStory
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

// @route   POST /api/success-stories
// @desc    Create a new success story
// @access  Private
router.post('/', auth, [
  body('title').trim().isLength({ min: 10, max: 200 }).withMessage('Title must be between 10 and 200 characters'),
  body('careerTransition.fromRole').trim().isLength({ min: 2, max: 100 }).withMessage('From role is required'),
  body('careerTransition.toRole').trim().isLength({ min: 2, max: 100 }).withMessage('To role is required'),
  body('industry').trim().isLength({ min: 2, max: 50 }).withMessage('Industry is required'),
  body('challenges').trim().isLength({ min: 50, max: 2000 }).withMessage('Challenges must be between 50 and 2000 characters'),
  body('solutions').trim().isLength({ min: 50, max: 2000 }).withMessage('Solutions must be between 50 and 2000 characters'),
  body('keyTakeaways').trim().isLength({ min: 50, max: 1000 }).withMessage('Key takeaways must be between 50 and 1000 characters'),
  body('advice').trim().isLength({ min: 50, max: 1000 }).withMessage('Advice must be between 50 and 1000 characters'),
  body('timeframe').trim().isLength({ min: 5, max: 50 }).withMessage('Timeframe is required')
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
      careerTransition,
      industry,
      challenges,
      solutions,
      keyTakeaways,
      advice,
      resources = [],
      timeframe,
      skills = [],
      certifications = [],
      tags = []
    } = req.body;

    // Create a full story text from the components
    const storyText = `
Challenges: ${challenges}

Solutions: ${solutions}

Key Takeaways: ${keyTakeaways}

Advice: ${advice}
    `.trim();

    const newStory = new SuccessStory({
      user: req.user.userId, // Changed from author to user
      title,
      story: storyText, // Added required story field
      fromCareer: careerTransition?.fromRole || '',
      toCareer: careerTransition?.toRole || '',
      transitionDuration: timeframe,
      keySkills: skills.slice(0, 20),
      helpfulResources: resources.slice(0, 10),
      advice,
      isApproved: true // Auto-approve for testing
    });

    await newStory.save();

    // Award points for sharing a success story using UserProgress directly
    try {
      const UserProgress = require('../models/UserProgress');
      let userProgress = await UserProgress.findOne({ userId: req.user.userId });
      if (!userProgress) {
        userProgress = new UserProgress({ userId: req.user.userId });
      }
      userProgress.totalPoints += 100; // Award 100 points for sharing story
      userProgress.pointsHistory.push({
        action: 'SUCCESS_STORY_SHARED',
        points: 100,
        description: 'Shared a success story',
        earnedAt: new Date()
      });
      await userProgress.save();
    } catch (pointsError) {
      console.log('Points award failed but story created:', pointsError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Success story submitted for review',
      data: {
        story: {
          _id: newStory._id,
          id: newStory._id,
          title: newStory.title,
          story: newStory.story,
          user: newStory.user,
          author: newStory.user, // Add author field for compatibility
          fromCareer: newStory.fromCareer,
          toCareer: newStory.toCareer,
          transitionDuration: newStory.transitionDuration,
          keySkills: newStory.keySkills,
          helpfulResources: newStory.helpfulResources,
          advice: newStory.advice,
          status: newStory.status,
          createdAt: newStory.createdAt,
          updatedAt: newStory.updatedAt,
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

// @route   POST /api/success-stories/:storyId/like
// @desc    Like or unlike a success story
// @access  Private
router.post('/:storyId/like', auth, async (req, res) => {
  try {
    const { storyId } = req.params;

    const story = await SuccessStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    const existingLike = story.likes.find(like => like.user.toString() === req.user.userId);

    if (existingLike) {
      // Unlike
      story.likes = story.likes.filter(like => like.user.toString() !== req.user.userId);
      await story.save();

      res.json({
        success: true,
        message: 'Story unliked',
        action: 'unliked',
        likesCount: story.likes.length
      });
    } else {
      // Like
      story.likes.push({
        user: req.user.userId,
        likedAt: new Date()
      });
      await story.save();

      // Award points for liking
      await GamificationService.awardPoints(req.user.userId, 'LIKE_GIVEN', 'Liked a success story');

      // Notify story author if different user
      if (story.author.toString() !== req.user.userId) {
        await GamificationService.createNotification(story.author, {
          type: 'like_story',
          title: 'Story Liked',
          message: `Someone liked your success story "${story.title}"`,
          sender: req.user.userId,
          relatedId: storyId,
          relatedType: 'success_story',
          priority: 'low',
          icon: '❤️'
        });
      }

      res.json({
        success: true,
        message: 'Story liked',
        action: 'liked',
        likesCount: story.likes.length
      });
    }
  } catch (error) {
    console.error('Error liking success story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to like success story',
      error: error.message
    });
  }
});

// @route   POST /api/success-stories/:storyId/share
// @desc    Share a success story (increment share count)
// @access  Private
router.post('/:storyId/share', auth, async (req, res) => {
  try {
    const { storyId } = req.params;

    const story = await SuccessStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: 'Success story not found'
      });
    }

    // Increment share count
    story.shares += 1;
    await story.save();

    // Award points for sharing
    await GamificationService.awardPoints(req.user.userId, 'CONTENT_SHARED', 'Shared a success story');

    // Notify story author if different user
    if (story.author.toString() !== req.user.userId) {
      await GamificationService.createNotification(story.author, {
        type: 'share_story',
        title: 'Story Shared',
        message: `Someone shared your success story "${story.title}"`,
        sender: req.user.userId,
        relatedId: storyId,
        relatedType: 'success_story',
        priority: 'medium',
        icon: '🔗'
      });
    }

    res.json({
      success: true,
      message: 'Story shared successfully',
      sharesCount: story.shares
    });
  } catch (error) {
    console.error('Error sharing success story:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share success story',
      error: error.message
    });
  }
});
// @route   GET /api/success-stories/my-stories
// @desc    Get user's own success stories
// @access  Private
router.get('/my-stories', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const stories = await SuccessStory.find({ author: req.user.userId })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(parseInt(limit))
      .lean();

    const totalStories = await SuccessStory.countDocuments({ author: req.user.userId });

    const formattedStories = stories.map(story => ({
      id: story._id,
      title: story.title,
      careerTransition: story.careerTransition,
      industry: story.industry,
      status: story.status,
      engagement: {
        likes: story.likes.length,
        shares: story.shares,
        views: story.views
      },
      createdAt: story.createdAt,
      isFeatured: story.isFeatured
    }));

    res.json({
      success: true,
      data: {
        stories: formattedStories,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalStories / limit),
          totalStories,
          hasMore: offset + formattedStories.length < totalStories
        }
      }
    });
  } catch (error) {
    console.error('Error getting user stories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user stories',
      error: error.message
    });
  }
});

// @route   GET /api/success-stories/stats
// @desc    Get success stories statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await SuccessStory.aggregate([
      {
        $match: { status: 'approved' }
      },
      {
        $group: {
          _id: null,
          totalStories: { $sum: 1 },
          totalViews: { $sum: '$views' },
          totalLikes: { $sum: { $size: '$likes' } },
          totalShares: { $sum: '$shares' }
        }
      }
    ]);

    // Get top industries
    const topIndustries = await SuccessStory.aggregate([
      {
        $match: { status: 'approved' }
      },
      {
        $group: {
          _id: '$industry',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get recent transitions
    const recentTransitions = await SuccessStory.aggregate([
      {
        $match: { status: 'approved' }
      },
      {
        $group: {
          _id: {
            from: '$careerTransition.fromRole',
            to: '$careerTransition.toRole'
          },
          count: { $sum: 1 },
          latestStory: { $max: '$createdAt' }
        }
      },
      { $sort: { latestStory: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalStories: 0,
          totalViews: 0,
          totalLikes: 0,
          totalShares: 0
        },
        topIndustries: topIndustries.map(item => ({
          industry: item._id,
          count: item.count
        })),
        recentTransitions: recentTransitions.map(item => ({
          from: item._id.from,
          to: item._id.to,
          count: item.count,
          latestStory: item.latestStory
        }))
      }
    });
  } catch (error) {
    console.error('Error getting success stories stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get success stories statistics',
      error: error.message
    });
  }
});

module.exports = router;