const mongoose = require('mongoose');

// Success Stories Schema for showcasing user achievements
const successStorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 150
  },
  
  story: {
    type: String,
    required: true,
    maxlength: 3000
  },
  
  // Career transition details
  fromCareer: String,
  toCareer: String,
  transitionDuration: String, // e.g., "6 months", "1 year"
  
  // Key achievements
  achievements: [String],
  
  // Skills that helped in transition
  keySkills: [String],
  
  // Resources that helped
  helpfulResources: [String],
  
  // Advice for others
  advice: String,
  
  // Media attachments
  images: [String], // URLs to images
  
  // Engagement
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
  
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  views: {
    type: Number,
    default: 0
  },
  
  // Moderation and featuring
  isApproved: {
    type: Boolean,
    default: false
  },
  
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  moderatedAt: Date,
  
  // Privacy
  isAnonymous: {
    type: Boolean,
    default: false
  }
  
}, {
  timestamps: true
});

// Indexes
successStorySchema.index({ isApproved: 1, createdAt: -1 });
successStorySchema.index({ isFeatured: 1, createdAt: -1 });
successStorySchema.index({ toCareer: 1 });

module.exports = mongoose.model('SuccessStory', successStorySchema);