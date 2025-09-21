const mongoose = require('mongoose');

// Social Connection Schema for peer connections and following system
const socialConnectionSchema = new mongoose.Schema({
  follower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  following: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  connectionType: {
    type: String,
    enum: ['follow', 'mutual', 'mentor', 'mentee'],
    default: 'follow'
  },
  
  isAccepted: {
    type: Boolean,
    default: true // Auto-accept for follows, manual for mentor relationships
  },
  
  connectionDate: {
    type: Date,
    default: Date.now
  },
  
  sharedInterests: [String], // Common career interests
  
  interactionCount: {
    type: Number,
    default: 0
  },
  
  lastInteraction: Date
  
}, {
  timestamps: true
});

// Compound index to prevent duplicate connections
socialConnectionSchema.index({ follower: 1, following: 1 }, { unique: true });

module.exports = mongoose.model('SocialConnection', socialConnectionSchema);