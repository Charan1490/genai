const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const { 
  UserProfile, 
  Connection, 
  ForumCategory, 
  ForumTopic, 
  ForumReply, 
  SuccessStory,
  ActivityFeed,
  Notification,
  defaultForumCategories 
} = require('../models/Social');
const User = require('../models/User');
const GamificationService = require('../services/GamificationService');

// GET /profile - Get current user's profile
router.get('/profile', auth, async (req, res) => {
  try {
    const targetUserId = req.user.userId;

    let userProfile = await UserProfile.findOne({ userId: targetUserId })
      .populate('userId', 'name email createdAt')
      .lean();

    if (!userProfile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: userProfile
    });
  } catch (error) {
    console.error('Error getting current user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
});

// GET /profile/:userId - Get user's public profile
router.get('/profile/:userId', auth, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const isOwnProfile = targetUserId === req.user.userId;

    let userProfile = await UserProfile.findOne({ userId: targetUserId })
      .populate('userId', 'firstName lastName email createdAt');

    if (!userProfile) {
      // Create profile if it doesn't exist (for own profile)
      if (isOwnProfile) {
        const user = await User.findById(targetUserId);
        userProfile = new UserProfile({
          userId: targetUserId,
          displayName: `${user.firstName} ${user.lastName}`,
          location: {
            city: user.city,
            state: user.state,
            country: 'India'
          }
        });
        await userProfile.save();
      } else {
        return res.status(404).json({
          success: false,
          message: 'Profile not found'
        });
      }
    }

    // Check privacy settings
    if (!isOwnProfile && userProfile.privacy.profileVisibility === 'private') {
      return res.status(403).json({
        success: false,
        message: 'This profile is private'
      });
    }

    // Get gamification data
    const gamificationData = await GamificationService.getUserGamification(targetUserId);
    
    // Get connection status
    let connectionStatus = null;
    if (!isOwnProfile) {
      const connection = await Connection.findOne({
        $or: [
          { requester: req.user.userId, recipient: targetUserId },
          { requester: targetUserId, recipient: req.user.userId }
        ]
      });
      connectionStatus = connection ? connection.status : 'none';
    }

    // Get recent activities (if allowed)
    let recentActivities = [];
    if (isOwnProfile || userProfile.privacy.showStats) {
      recentActivities = await ActivityFeed.find({ 
        user: targetUserId,
        visibility: isOwnProfile ? { $in: ['public', 'connections', 'private'] } : 'public'
      })
      .sort({ createdAt: -1 })
      .limit(5);
    }

    res.json({
      success: true,
      data: {
        profile: userProfile,
        gamification: {
          totalPoints: gamificationData.totalPoints,
          currentLevel: gamificationData.currentLevel,
          levelName: gamificationData.levelName,
          achievementsCount: gamificationData.unlockedAchievements.length,
          currentStreak: gamificationData.currentStreak
        },
        connectionStatus,
        isOwnProfile,
        recentActivities: recentActivities.map(activity => ({
          type: activity.type,
          title: activity.title,
          createdAt: activity.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
});

// PUT /profile - Update user's profile
router.put('/profile', [
  auth,
  body('displayName').optional().isLength({ min: 2, max: 50 }),
  body('bio').optional().isLength({ max: 500 }),
  body('currentRole').optional().isLength({ max: 100 }),
  body('targetRole').optional().isLength({ max: 100 })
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

    const updateData = req.body;
    updateData.updatedAt = new Date();

    let userProfile = await UserProfile.findOne({ userId: req.user.userId });
    
    if (!userProfile) {
      const user = await User.findById(req.user.userId);
      userProfile = new UserProfile({
        userId: req.user.userId,
        displayName: `${user.firstName} ${user.lastName}`,
        ...updateData
      });
    } else {
      Object.assign(userProfile, updateData);
    }

    await userProfile.save();

    // Award points for profile update
    await GamificationService.awardPoints(req.user.userId, 10, 'social', 'Profile updated');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: userProfile
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
});

// POST /connect - Send connection request
router.post('/connect', [
  auth,
  body('userId').isMongoId(),
  body('message').optional().isLength({ max: 500 }),
  body('connectionType').optional().isIn(['peer', 'mentor', 'mentee', 'colleague', 'friend'])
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

    const { userId: recipientId, message, connectionType } = req.body;

    if (recipientId === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot connect to yourself'
      });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { requester: req.user.userId, recipient: recipientId },
        { requester: recipientId, recipient: req.user.userId }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection already exists or pending'
      });
    }

    // Check if recipient allows connections
    const recipientProfile = await UserProfile.findOne({ userId: recipientId });
    if (recipientProfile && !recipientProfile.privacy.allowConnections) {
      return res.status(403).json({
        success: false,
        message: 'User is not accepting connection requests'
      });
    }

    const connection = new Connection({
      requester: req.user.userId,
      recipient: recipientId,
      message,
      connectionType: connectionType || 'peer',
      status: 'pending'
    });

    await connection.save();

    // Send notification to recipient
    await GamificationService.sendNotification(
      recipientId,
      'connection_request',
      'New Connection Request',
      'Someone wants to connect with you!',
      `/connections/requests`
    );

    // Award points for social interaction
    await GamificationService.awardPoints(req.user.userId, 5, 'social', 'Connection request sent');

    res.json({
      success: true,
      message: 'Connection request sent successfully',
      data: connection
    });
  } catch (error) {
    console.error('Error sending connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send connection request',
      error: error.message
    });
  }
});

// PUT /connect/:connectionId - Accept/decline connection request
router.put('/connect/:connectionId', [
  auth,
  body('action').isIn(['accept', 'decline'])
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

    const { connectionId } = req.params;
    const { action } = req.body;

    const connection = await Connection.findById(connectionId);
    
    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    if (connection.recipient.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to modify this connection'
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Connection request already processed'
      });
    }

    connection.status = action === 'accept' ? 'accepted' : 'declined';
    connection.updatedAt = new Date();
    await connection.save();

    if (action === 'accept') {
      // Update connection counts
      await UserProfile.updateOne(
        { userId: connection.requester },
        { $inc: { connectionsCount: 1 } }
      );
      await UserProfile.updateOne(
        { userId: connection.recipient },
        { $inc: { connectionsCount: 1 } }
      );

      // Send notification to requester
      await GamificationService.sendNotification(
        connection.requester,
        'connection_accepted',
        'Connection Accepted!',
        'Your connection request was accepted',
        `/profile/${req.user.userId}`
      );

      // Award points to both users
      await GamificationService.awardPoints(req.user.userId, 10, 'social', 'Connection accepted');
      await GamificationService.awardPoints(connection.requester, 10, 'social', 'Connection established');

      // Create activity feed entries
      await GamificationService.createActivityFeed(
        req.user.userId,
        'connection_made',
        'New Connection!',
        'Made a new professional connection',
        { connectionUserId: connection.requester }
      );
    }

    res.json({
      success: true,
      message: `Connection request ${action}ed successfully`,
      data: connection
    });
  } catch (error) {
    console.error('Error processing connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process connection request',
      error: error.message
    });
  }
});

// GET /connections - Get user's connections
router.get('/connections', auth, async (req, res) => {
  try {
    const { status = 'accepted', page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const connections = await Connection.find({
      $or: [
        { requester: req.user.userId, status },
        { recipient: req.user.userId, status }
      ]
    })
    .populate('requester', 'firstName lastName')
    .populate('recipient', 'firstName lastName')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const totalConnections = await Connection.countDocuments({
      $or: [
        { requester: req.user.userId, status },
        { recipient: req.user.userId, status }
      ]
    });

    // Format connections to show the other user
    const formattedConnections = connections.map(connection => {
      const isRequester = connection.requester._id.toString() === req.user.userId;
      const otherUser = isRequester ? connection.recipient : connection.requester;
      
      return {
        id: connection._id,
        user: otherUser,
        connectionType: connection.connectionType,
        status: connection.status,
        message: connection.message,
        connectedAt: connection.status === 'accepted' ? connection.updatedAt : connection.createdAt,
        isRequester
      };
    });

    res.json({
      success: true,
      data: {
        connections: formattedConnections,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalConnections / limit),
          totalConnections,
          hasMore: skip + connections.length < totalConnections
        }
      }
    });
  } catch (error) {
    console.error('Error getting connections:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get connections',
      error: error.message
    });
  }
});

// GET /discover - Discover users to connect with
router.get('/discover', auth, async (req, res) => {
  try {
    const { interests, location, experienceLevel, limit = 20 } = req.query;
    const user = await User.findById(req.user.userId);

    // Build match criteria
    let matchCriteria = {
      userId: { $ne: req.user.userId },
      'privacy.profileVisibility': { $in: ['public', 'connections'] },
      'privacy.allowConnections': true
    };

    if (interests) {
      matchCriteria.industryInterests = { $in: interests.split(',') };
    }

    if (location) {
      matchCriteria['location.city'] = location;
    }

    if (experienceLevel) {
      matchCriteria.experienceLevel = experienceLevel;
    }

    // Get existing connections to exclude
    const existingConnections = await Connection.find({
      $or: [
        { requester: req.user.userId },
        { recipient: req.user.userId }
      ]
    }).select('requester recipient');

    const connectedUserIds = existingConnections.map(conn => 
      conn.requester.toString() === req.user.userId ? conn.recipient : conn.requester
    );

    matchCriteria.userId = { $nin: [req.user.userId, ...connectedUserIds] };

    const profiles = await UserProfile.find(matchCriteria)
      .populate('userId', 'firstName lastName')
      .limit(parseInt(limit))
      .sort({ updatedAt: -1 });

    // Calculate compatibility score based on shared interests
    const profilesWithScore = profiles.map(profile => {
      let compatibilityScore = 0;
      
      if (user.careerInterests && profile.industryInterests) {
        const sharedInterests = user.careerInterests.filter(interest => 
          profile.industryInterests.includes(interest)
        ).length;
        compatibilityScore += sharedInterests * 20;
      }

      if (user.city === profile.location?.city) {
        compatibilityScore += 30;
      }

      if (user.state === profile.location?.state) {
        compatibilityScore += 15;
      }

      return {
        ...profile.toObject(),
        compatibilityScore: Math.min(compatibilityScore, 100)
      };
    });

    // Sort by compatibility score
    profilesWithScore.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    res.json({
      success: true,
      data: {
        profiles: profilesWithScore,
        totalFound: profilesWithScore.length
      }
    });
  } catch (error) {
    console.error('Error discovering users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to discover users',
      error: error.message
    });
  }
});

// GET /feed - Get social activity feed
router.get('/feed', auth, async (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    
    // Get user's connections
    const connections = await Connection.find({
      $or: [
        { requester: req.user.userId, status: 'accepted' },
        { recipient: req.user.userId, status: 'accepted' }
      ]
    });

    const connectedUserIds = connections.map(conn => 
      conn.requester.toString() === req.user.userId.toString() 
        ? conn.recipient 
        : conn.requester
    );

    // Include current user in feed
    connectedUserIds.push(req.user.userId);

    // Get activity feed from connected users
    const activities = await ActivityFeed.find({
      user: { $in: connectedUserIds }
    })
    .populate('user', 'firstName lastName')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset));

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Error getting social feed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get social feed'
    });
  }
});

// GET /search - Search for users
router.get('/search', auth, async (req, res) => {
  try {
    const { query, q, limit = 10 } = req.query;
    const searchQuery = query || q; // Accept both 'query' and 'q' parameters
    
    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }

    const User = require('../models/User');
    
    const users = await User.find({
      $and: [
        { _id: { $ne: req.user.userId } }, // Exclude current user
        {
          $or: [
            { firstName: { $regex: searchQuery, $options: 'i' } },
            { lastName: { $regex: searchQuery, $options: 'i' } },
            { email: { $regex: searchQuery, $options: 'i' } }
          ]
        }
      ]
    })
    .select('firstName lastName email createdAt')
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users'
    });
  }
});

module.exports = router;