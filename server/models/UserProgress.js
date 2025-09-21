const mongoose = require('mongoose');

// Gamification Schema for tracking user progress, points, levels, and achievements
const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  // Points & Levels System
  totalPoints: {
    type: Number,
    default: 0
  },
  
  currentLevel: {
    type: Number,
    default: 1
  },
  
  levelName: {
    type: String,
    default: 'Beginner Explorer'
  },
  
  pointsToNextLevel: {
    type: Number,
    default: 100
  },
  
  // Achievements & Badges
  badges: [{
    badgeId: String,
    name: String,
    description: String,
    iconUrl: String,
    earnedAt: {
      type: Date,
      default: Date.now
    },
    category: {
      type: String,
      enum: ['assessment', 'learning', 'career', 'social', 'milestone'],
      default: 'milestone'
    }
  }],
  
  // Activity Points History
  pointsHistory: [{
    action: String,
    points: Number,
    earnedAt: {
      type: Date,
      default: Date.now
    },
    description: String
  }],
  
  // Learning Streaks
  currentStreak: {
    type: Number,
    default: 0
  },
  
  longestStreak: {
    type: Number,
    default: 0
  },
  
  lastActivityDate: Date,
  
  // Achievement Statistics
  stats: {
    assessmentsCompleted: { type: Number, default: 0 },
    skillsLearned: { type: Number, default: 0 },
    coursesCompleted: { type: Number, default: 0 },
    jobsExplored: { type: Number, default: 0 },
    peersHelped: { type: Number, default: 0 },
    postsCreated: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 }
  },
  
  // Leaderboard eligibility
  isPublic: {
    type: Boolean,
    default: true
  },
  
  region: String,
  careerInterest: String
  
}, {
  timestamps: true
});

// Indexes for leaderboards
userProgressSchema.index({ totalPoints: -1 });
userProgressSchema.index({ currentLevel: -1 });
userProgressSchema.index({ region: 1, totalPoints: -1 });
userProgressSchema.index({ careerInterest: 1, totalPoints: -1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);