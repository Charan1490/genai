const mongoose = require('mongoose');

// Discussion Forum Schema for community features
const forumPostSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  
  content: {
    type: String,
    required: true,
    maxlength: 5000
  },
  
  category: {
    type: String,
    enum: [
      'career-advice',
      'skill-development',
      'job-search',
      'interview-tips',
      'success-stories',
      'general-discussion',
      'mentorship',
      'industry-insights'
    ],
    required: true
  },
  
  tags: [String],
  
  // Engagement metrics
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  views: {
    type: Number,
    default: 0
  },
  
  // Reply system
  replies: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: 2000
    },
    likes: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      likedAt: {
        type: Date,
        default: Date.now
      }
    }],
    createdAt: {
      type: Date,
      default: Date.now
    },
    isModerated: {
      type: Boolean,
      default: false
    }
  }],
  
  // Moderation
  isModerated: {
    type: Boolean,
    default: false
  },
  
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  isPinned: {
    type: Boolean,
    default: false
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'closed', 'archived'],
    default: 'active'
  },
  
  lastActivity: {
    type: Date,
    default: Date.now
  }
  
}, {
  timestamps: true
});

// Indexes for efficient querying
forumPostSchema.index({ category: 1, createdAt: -1 });
forumPostSchema.index({ author: 1, createdAt: -1 });
forumPostSchema.index({ tags: 1 });
forumPostSchema.index({ lastActivity: -1 });

module.exports = mongoose.model('ForumPost', forumPostSchema);