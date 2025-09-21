const mongoose = require('mongoose');

// Notification Schema for in-app notifications
const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  type: {
    type: String,
    enum: [
      'new_follower',
      'like_post',
      'comment_post',
      'achievement_unlocked',
      'level_up',
      'new_job_match',
      'learning_reminder',
      'peer_milestone',
      'course_completion',
      'skill_badge_earned',
      'story_featured',
      'mentor_request',
      'system_update'
    ],
    required: true
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  
  message: {
    type: String,
    required: true,
    maxlength: 300
  },
  
  // Related data
  relatedId: String, // ID of related post, achievement, etc.
  relatedType: String, // Type of related object
  
  // Action URL
  actionUrl: String,
  
  // Status
  isRead: {
    type: Boolean,
    default: false
  },
  
  readAt: Date,
  
  // Priority
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  // Icon for notification
  icon: String,
  
  // Expiry (for temporary notifications)
  expiresAt: Date
  
}, {
  timestamps: true
});

// Indexes
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Notification', notificationSchema);