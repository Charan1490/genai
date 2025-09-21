const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Notification = require('../models/Notification');
const GamificationService = require('../services/GamificationService');

// @route   GET /api/notifications
// @desc    Get user notifications with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      type, 
      priority, 
      unreadOnly = false 
    } = req.query;

    // Build query
    let query = { user: req.user.userId };
    
    if (type) query.type = type;
    if (priority) query.priority = priority;
    if (unreadOnly === 'true') query.isRead = false;

    const offset = (page - 1) * limit;

    const notifications = await Notification.find(query)
      .populate('sender', 'firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(parseInt(limit))
      .lean();

    const totalNotifications = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ 
      user: req.user.userId, 
      isRead: false 
    });

    // Format notifications
    const formattedNotifications = notifications.map(notification => ({
      id: notification._id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      sender: notification.sender ? {
        id: notification.sender._id,
        name: `${notification.sender.firstName} ${notification.sender.lastName}`,
        profilePicture: notification.sender.profilePicture
      } : null,
      relatedId: notification.relatedId,
      relatedType: notification.relatedType,
      actionUrl: notification.actionUrl,
      priority: notification.priority,
      icon: notification.icon,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      expiresAt: notification.expiresAt
    }));

    res.json({
      success: true,
      data: {
        notifications: formattedNotifications,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalNotifications / limit),
          totalNotifications,
          hasMore: offset + formattedNotifications.length < totalNotifications
        },
        unreadCount
      }
    });
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notifications',
      error: error.message
    });
  }
});

// @route   GET /api/notifications/unread-count
// @desc    Get count of unread notifications
// @access  Private
router.get('/unread-count', auth, async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({ 
      user: req.user.userId, 
      isRead: false 
    });

    res.json({
      success: true,
      data: { unreadCount }
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message
    });
  }
});

// @route   PUT /api/notifications/:notificationId/read
// @desc    Mark a notification as read
// @access  Private
router.put('/:notificationId/read', auth, async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findOne({
      _id: notificationId,
      user: req.user.userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
});

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put('/mark-all-read', auth, async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user.userId, isRead: false },
      { 
        isRead: true, 
        readAt: new Date() 
      }
    );

    const updatedCount = await Notification.countDocuments({
      user: req.user.userId,
      isRead: true,
      readAt: { $gte: new Date(Date.now() - 1000) } // Read in last second
    });

    res.json({
      success: true,
      message: 'All notifications marked as read',
      data: { updatedCount }
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: error.message
    });
  }
});

// @route   DELETE /api/notifications/:notificationId
// @desc    Delete a notification
// @access  Private
router.delete('/:notificationId', auth, async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      user: req.user.userId
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
});

// @route   DELETE /api/notifications/clear-read
// @desc    Clear all read notifications
// @access  Private
router.delete('/clear-read', auth, async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      user: req.user.userId,
      isRead: true
    });

    res.json({
      success: true,
      message: 'Read notifications cleared successfully',
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    console.error('Error clearing read notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear read notifications',
      error: error.message
    });
  }
});

// @route   GET /api/notifications/types
// @desc    Get all notification types for filtering
// @access  Private
router.get('/types', auth, async (req, res) => {
  try {
    const types = [
      {
        id: 'achievement',
        name: 'Achievements',
        description: 'Badges, level ups, and milestone completions',
        icon: '🏆',
        color: '#F59E0B'
      },
      {
        id: 'social',
        name: 'Social',
        description: 'New followers, connection requests, and mentions',
        icon: '👥',
        color: '#3B82F6'
      },
      {
        id: 'like_post',
        name: 'Post Likes',
        description: 'Someone liked your forum post',
        icon: '👍',
        color: '#10B981'
      },
      {
        id: 'comment_post',
        name: 'Post Comments',
        description: 'Someone commented on your post',
        icon: '💬',
        color: '#8B5CF6'
      },
      {
        id: 'like_story',
        name: 'Story Likes',
        description: 'Someone liked your success story',
        icon: '❤️',
        color: '#EF4444'
      },
      {
        id: 'share_story',
        name: 'Story Shares',
        description: 'Someone shared your success story',
        icon: '🔗',
        color: '#06B6D4'
      },
      {
        id: 'follow',
        name: 'New Followers',
        description: 'Someone started following you',
        icon: '➕',
        color: '#84CC16'
      },
      {
        id: 'reminder',
        name: 'Reminders',
        description: 'Assessment reminders and schedule notifications',
        icon: '⏰',
        color: '#F97316'
      },
      {
        id: 'system',
        name: 'System',
        description: 'Platform updates and announcements',
        icon: '🔔',
        color: '#6B7280'
      }
    ];

    // Get count for each type
    const typesWithCounts = await Promise.all(
      types.map(async (type) => {
        const count = await Notification.countDocuments({
          user: req.user.userId,
          type: type.id
        });

        const unreadCount = await Notification.countDocuments({
          user: req.user.userId,
          type: type.id,
          isRead: false
        });

        return {
          ...type,
          count,
          unreadCount
        };
      })
    );

    res.json({
      success: true,
      data: typesWithCounts
    });
  } catch (error) {
    console.error('Error getting notification types:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get notification types',
      error: error.message
    });
  }
});

// @route   POST /api/notifications/preferences
// @desc    Update notification preferences
// @access  Private
router.post('/preferences', auth, async (req, res) => {
  try {
    const { preferences } = req.body;

    // In a real app, you'd store these in a UserPreferences model
    // For now, we'll just acknowledge the update
    const defaultPreferences = {
      achievements: true,
      social: true,
      posts: true,
      stories: true,
      reminders: true,
      system: true,
      email: false,
      push: true,
      dailyDigest: false
    };

    const updatedPreferences = { ...defaultPreferences, ...preferences };

    res.json({
      success: true,
      message: 'Notification preferences updated',
      data: { preferences: updatedPreferences }
    });
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification preferences',
      error: error.message
    });
  }
});

// @route   GET /api/notifications/recent
// @desc    Get recent notifications for dashboard
// @access  Private
router.get('/recent', auth, async (req, res) => {
  try {
    const recentNotifications = await Notification.find({
      user: req.user.userId
    })
    .populate('sender', 'firstName lastName profilePicture')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

    const formattedNotifications = recentNotifications.map(notification => ({
      id: notification._id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      sender: notification.sender ? {
        name: `${notification.sender.firstName} ${notification.sender.lastName}`,
        profilePicture: notification.sender.profilePicture
      } : null,
      icon: notification.icon,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      actionUrl: notification.actionUrl
    }));

    res.json({
      success: true,
      data: formattedNotifications
    });
  } catch (error) {
    console.error('Error getting recent notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recent notifications',
      error: error.message
    });
  }
});

// @route   POST /api/notifications/test
// @desc    Create a test notification (development only)
// @access  Private
router.post('/test', auth, async (req, res) => {
  try {
    // Only allow in development environment
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        message: 'Test notifications not allowed in production'
      });
    }

    const testNotification = await GamificationService.createNotification(req.user.userId, {
      type: 'system',
      title: 'Test Notification',
      message: 'This is a test notification to verify the system is working correctly.',
      priority: 'medium',
      icon: '🧪'
    });

    res.json({
      success: true,
      message: 'Test notification created',
      data: { notificationId: testNotification._id }
    });
  } catch (error) {
    console.error('Error creating test notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create test notification',
      error: error.message
    });
  }
});

module.exports = router;