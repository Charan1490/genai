const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  platform: {
    type: String,
    required: true,
    enum: ['YouTube', 'Coursera', 'edX', 'Khan Academy', 'GitHub', 'Codecademy', 'Scrimba', 'Egghead', 'FreeCodeCamp', 'Other']
  },
  skill: {
    type: String,
    required: true
  },
  level: {
    type: String,
    required: true,
    enum: ['Beginner', 'Intermediate', 'Advanced']
  },
  duration: {
    type: String, // e.g., "2 hours", "3 weeks", "Self-paced"
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 4
  },
  isFree: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient searching
learningResourceSchema.index({ skill: 1, level: 1 });
learningResourceSchema.index({ platform: 1 });

module.exports = mongoose.model('LearningResource', learningResourceSchema);