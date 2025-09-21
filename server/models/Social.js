const mongoose = require('mongoose');

// User Profile Schema (Public Profile Information)
const userProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  // Public Profile Info
  displayName: { type: String, required: true },
  bio: { type: String, maxlength: 500 },
  avatar: { type: String, default: '' }, // URL to avatar image
  location: {
    city: String,
    state: String,
    country: { type: String, default: 'India' }
  },
  
  // Career Information
  currentRole: String,
  targetRole: String,
  industryInterests: [String],
  experienceLevel: { 
    type: String, 
    enum: ['student', 'fresher', 'junior', 'mid', 'senior', 'expert'],
    default: 'student'
  },
  
  // Public Statistics
  publicStats: {
    skillsLearned: { type: Number, default: 0 },
    assessmentsCompleted: { type: Number, default: 0 },
    learningStreak: { type: Number, default: 0 },
    careerMatches: { type: Number, default: 0 },
    helpfulContributions: { type: Number, default: 0 }
  },
  
  // Social Features
  followersCount: { type: Number, default: 0 },
  followingCount: { type: Number, default: 0 },
  connectionsCount: { type: Number, default: 0 },
  
  // Profile Settings
  privacy: {
    profileVisibility: { type: String, enum: ['public', 'connections', 'private'], default: 'public' },
    showStats: { type: Boolean, default: true },
    showLocation: { type: Boolean, default: true },
    showCareerInfo: { type: Boolean, default: true },
    allowConnections: { type: Boolean, default: true }
  },
  
  // Verification & Trust
  isVerified: { type: Boolean, default: false },
  trustScore: { type: Number, default: 0, min: 0, max: 100 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Peer Connections Schema
const connectionSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'declined', 'blocked'],
    default: 'pending'
  },
  
  connectionType: {
    type: String,
    enum: ['peer', 'mentor', 'mentee', 'colleague', 'friend'],
    default: 'peer'
  },
  
  commonInterests: [String], // Shared career interests
  message: { type: String, maxlength: 500 }, // Connection request message
  
  interactionCount: { type: Number, default: 0 },
  lastInteraction: Date,
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Discussion Forum Schema
const forumCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  icon: String,
  color: { type: String, default: '#3B82F6' },
  careerFields: [String], // Related career fields
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  topicsCount: { type: Number, default: 0 },
  postsCount: { type: Number, default: 0 },
  lastActivity: Date,
  
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Forum Topic Schema
const forumTopicSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, required: true, maxlength: 5000 },
  
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumCategory', required: true },
  
  tags: [String],
  type: { 
    type: String, 
    enum: ['question', 'discussion', 'advice', 'success_story', 'resource'],
    default: 'discussion'
  },
  
  // Engagement Metrics
  views: { type: Number, default: 0 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  repliesCount: { type: Number, default: 0 },
  
  // Status
  isPinned: { type: Boolean, default: false },
  isClosed: { type: Boolean, default: false },
  isResolved: { type: Boolean, default: false },
  
  // Best Answer (for questions)
  bestAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumReply' },
  
  lastActivity: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Forum Reply Schema
const forumReplySchema = new mongoose.Schema({
  content: { type: String, required: true, maxlength: 3000 },
  
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumTopic', required: true },
  parentReply: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumReply' }, // For nested replies
  
  // Engagement
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  
  // Status
  isBestAnswer: { type: Boolean, default: false },
  isHelpful: { type: Boolean, default: false },
  helpfulVotes: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Social Activity Feed Schema
const activityFeedSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  type: {
    type: String,
    enum: [
      'achievement_unlocked',
      'level_up',
      'skill_mastered',
      'assessment_completed',
      'career_match_found',
      'job_saved',
      'connection_made',
      'forum_post_created',
      'success_story_shared',
      'milestone_reached'
    ],
    required: true
  },
  
  title: { type: String, required: true },
  description: String,
  
  // Related Data
  relatedData: {
    achievementId: String,
    newLevel: Number,
    skillName: String,
    careerTitle: String,
    connectionUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    forumTopicId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumTopic' },
    points: Number
  },
  
  // Visibility
  visibility: { 
    type: String, 
    enum: ['public', 'connections', 'private'],
    default: 'public'
  },
  
  // Engagement
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likesCount: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now }
});

// Default Forum Categories
const defaultForumCategories = [
  {
    name: 'Career Guidance',
    description: 'Get advice on career decisions, transitions, and planning',
    icon: '🎯',
    color: '#3B82F6',
    careerFields: ['general']
  },
  {
    name: 'Technology & IT',
    description: 'Discuss tech careers, programming, and digital skills',
    icon: '💻',
    color: '#10B981',
    careerFields: ['Technology & IT', 'Software Development', 'Data Science']
  },
  {
    name: 'Engineering',
    description: 'Engineering careers, projects, and technical discussions',
    icon: '⚙️',
    color: '#F59E0B',
    careerFields: ['Engineering', 'Mechanical Engineering', 'Civil Engineering']
  },
  {
    name: 'Business & Finance',
    description: 'Business careers, entrepreneurship, and finance topics',
    icon: '💼',
    color: '#8B5CF6',
    careerFields: ['Business Administration', 'Finance', 'Marketing']
  },
  {
    name: 'Healthcare',
    description: 'Medical careers, healthcare industry discussions',
    icon: '🏥',
    color: '#EF4444',
    careerFields: ['Healthcare', 'Medicine', 'Nursing']
  },
  {
    name: 'Success Stories',
    description: 'Share your career success stories and inspire others',
    icon: '🌟',
    color: '#F97316',
    careerFields: ['general']
  },
  {
    name: 'Learning Resources',
    description: 'Share and discover learning materials and courses',
    icon: '📚',
    color: '#06B6D4',
    careerFields: ['general']
  },
  {
    name: 'Job Market Insights',
    description: 'Discuss job market trends, salary insights, and opportunities',
    icon: '📈',
    color: '#84CC16',
    careerFields: ['general']
  }
];

const UserProfile = mongoose.model('UserProfile', userProfileSchema);
const Connection = mongoose.model('Connection', connectionSchema);
const ForumCategory = mongoose.model('ForumCategory', forumCategorySchema);
const ForumTopic = mongoose.model('ForumTopic', forumTopicSchema);
const ForumReply = mongoose.model('ForumReply', forumReplySchema);
const ActivityFeed = mongoose.model('ActivityFeed', activityFeedSchema);

module.exports = {
  UserProfile,
  Connection,
  ForumCategory,
  ForumTopic,
  ForumReply,
  ActivityFeed,
  defaultForumCategories
};