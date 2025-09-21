const mongoose = require('mongoose');

// User Achievements Schema
const achievementSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['assessment', 'learning', 'career', 'social', 'streak', 'milestone'],
    required: true 
  },
  points: { type: Number, required: true },
  requirements: {
    type: { type: String, enum: ['count', 'streak', 'completion', 'score'] },
    target: Number,
    metric: String // e.g., 'assessments_completed', 'days_streak', 'skill_progress'
  },
  rarity: { 
    type: String, 
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// User Points & Levels Schema
const userGamificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  // Points & Levels
  totalPoints: { type: Number, default: 0 },
  currentLevel: { type: Number, default: 1 },
  levelName: { type: String, default: 'Beginner Explorer' },
  pointsToNextLevel: { type: Number, default: 100 },
  
  // Achievements
  unlockedAchievements: [{
    achievementId: String,
    unlockedAt: { type: Date, default: Date.now },
    points: Number
  }],
  
  // Streaks
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastActivityDate: Date,
  
  // Activity Points Breakdown
  pointsBreakdown: {
    assessments: { type: Number, default: 0 },
    learning: { type: Number, default: 0 },
    social: { type: Number, default: 0 },
    career_exploration: { type: Number, default: 0 },
    milestones: { type: Number, default: 0 }
  },
  
  // Leaderboard Participation
  weeklyRank: { type: Number, default: null },
  monthlyRank: { type: Number, default: null },
  regionRank: { type: Number, default: null },
  
  // Progress Tracking
  weeklyProgress: {
    weekStart: Date,
    pointsEarned: { type: Number, default: 0 },
    activitiesCompleted: { type: Number, default: 0 },
    skillsLearned: { type: Number, default: 0 }
  },
  
  updatedAt: { type: Date, default: Date.now }
});

// Level Configuration
const levelConfig = {
  1: { name: 'Beginner Explorer', minPoints: 0, maxPoints: 99 },
  2: { name: 'Curious Learner', minPoints: 100, maxPoints: 299 },
  3: { name: 'Skill Seeker', minPoints: 300, maxPoints: 599 },
  4: { name: 'Career Navigator', minPoints: 600, maxPoints: 999 },
  5: { name: 'Knowledge Builder', minPoints: 1000, maxPoints: 1599 },
  6: { name: 'Skills Master', minPoints: 1600, maxPoints: 2499 },
  7: { name: 'Career Expert', minPoints: 2500, maxPoints: 3999 },
  8: { name: 'Industry Leader', minPoints: 4000, maxPoints: 6499 },
  9: { name: 'Career Guru', minPoints: 6500, maxPoints: 9999 },
  10: { name: 'Master Navigator', minPoints: 10000, maxPoints: Infinity }
};

// Achievement Definitions
const defaultAchievements = [
  // Assessment Achievements
  {
    id: 'first_assessment',
    name: 'First Steps',
    description: 'Complete your first assessment',
    icon: '🎯',
    category: 'assessment',
    points: 50,
    requirements: { type: 'count', target: 1, metric: 'assessments_completed' },
    rarity: 'common'
  },
  {
    id: 'assessment_master',
    name: 'Assessment Master',
    description: 'Complete all three assessments',
    icon: '🏆',
    category: 'assessment',
    points: 200,
    requirements: { type: 'count', target: 3, metric: 'all_assessments_completed' },
    rarity: 'rare'
  },
  
  // Learning Achievements
  {
    id: 'first_skill',
    name: 'Skill Unlocked',
    description: 'Start learning your first skill',
    icon: '📚',
    category: 'learning',
    points: 30,
    requirements: { type: 'count', target: 1, metric: 'skills_started' },
    rarity: 'common'
  },
  {
    id: 'skill_master',
    name: 'Skill Master',
    description: 'Master 5 skills',
    icon: '🎓',
    category: 'learning',
    points: 300,
    requirements: { type: 'count', target: 5, metric: 'skills_mastered' },
    rarity: 'epic'
  },
  
  // Career Achievements
  {
    id: 'career_explorer',
    name: 'Career Explorer',
    description: 'Explore 10 different careers',
    icon: '🔍',
    category: 'career',
    points: 100,
    requirements: { type: 'count', target: 10, metric: 'careers_explored' },
    rarity: 'common'
  },
  {
    id: 'job_hunter',
    name: 'Job Hunter',
    description: 'Save 20 jobs to your profile',
    icon: '💼',
    category: 'career',
    points: 150,
    requirements: { type: 'count', target: 20, metric: 'jobs_saved' },
    rarity: 'rare'
  },
  
  // Streak Achievements
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day activity streak',
    icon: '🔥',
    category: 'streak',
    points: 100,
    requirements: { type: 'streak', target: 7, metric: 'daily_streak' },
    rarity: 'rare'
  },
  {
    id: 'month_master',
    name: 'Month Master',
    description: 'Maintain a 30-day activity streak',
    icon: '🚀',
    category: 'streak',
    points: 500,
    requirements: { type: 'streak', target: 30, metric: 'daily_streak' },
    rarity: 'legendary'
  },
  
  // Social Achievements
  {
    id: 'social_butterfly',
    name: 'Social Butterfly',
    description: 'Connect with 10 peers',
    icon: '🦋',
    category: 'social',
    points: 80,
    requirements: { type: 'count', target: 10, metric: 'peer_connections' },
    rarity: 'common'
  },
  {
    id: 'mentor',
    name: 'Mentor',
    description: 'Help 5 users with forum answers',
    icon: '🌟',
    category: 'social',
    points: 200,
    requirements: { type: 'count', target: 5, metric: 'helpful_answers' },
    rarity: 'epic'
  },
  
  // Milestone Achievements
  {
    id: 'profile_perfectionist',
    name: 'Profile Perfectionist',
    description: 'Complete your profile 100%',
    icon: '✨',
    category: 'milestone',
    points: 100,
    requirements: { type: 'completion', target: 100, metric: 'profile_completion' },
    rarity: 'rare'
  },
  {
    id: 'points_collector',
    name: 'Points Collector',
    description: 'Earn 1000 total points',
    icon: '💎',
    category: 'milestone',
    points: 100,
    requirements: { type: 'count', target: 1000, metric: 'total_points' },
    rarity: 'epic'
  }
];

// Leaderboard Schema
const leaderboardSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['weekly', 'monthly', 'regional', 'global'],
    required: true 
  },
  period: { type: String, required: true }, // e.g., '2024-W12', '2024-03', 'mumbai'
  rankings: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    points: Number,
    rank: Number,
    username: String,
    level: Number,
    region: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Achievement = mongoose.model('Achievement', achievementSchema);
const UserGamification = mongoose.model('UserGamification', userGamificationSchema);
const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

module.exports = {
  Achievement,
  UserGamification,
  Leaderboard,
  levelConfig,
  defaultAchievements
};