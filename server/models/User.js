const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Personal Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  
  // Demographics
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    required: [true, 'Gender is required']
  },
  phone: {
    type: String,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  
  // Location
  state: {
    type: String,
    required: [true, 'State is required']
  },
  city: {
    type: String,
    required: [true, 'City is required']
  },
  pincode: {
    type: String,
    match: [/^[1-9][0-9]{5}$/, 'Please enter a valid pincode']
  },
  
  // Education
  currentEducationLevel: {
    type: String,
    enum: ['10th', '12th', 'undergraduate', 'postgraduate', 'diploma', 'other'],
    required: [true, 'Current education level is required']
  },
  stream: {
    type: String,
    enum: ['science', 'commerce', 'arts', 'engineering', 'medical', 'other']
  },
  currentYear: {
    type: String,
    enum: ['1', '2', '3', '4', '1st', '2nd', '3rd', '4th', 'graduate', 'other']
  },
  institution: {
    type: String,
    maxlength: [100, 'Institution name cannot exceed 100 characters']
  },
  
  // Career Information
  careerInterests: [{
    type: String,
    maxlength: [50, 'Career interest cannot exceed 50 characters']
  }],
  skillLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  
  // Assessment Data
  personalityTraits: {
    openness: { type: Number, min: 0, max: 100 },
    conscientiousness: { type: Number, min: 0, max: 100 },
    extraversion: { type: Number, min: 0, max: 100 },
    agreeableness: { type: Number, min: 0, max: 100 },
    neuroticism: { type: Number, min: 0, max: 100 }
  },
  
  // Skills Assessment Results
  skillsAssessment: {
    technical: {
      programming: { type: Number, min: 0, max: 100, default: 0 },
      dataAnalysis: { type: Number, min: 0, max: 100, default: 0 },
      design: { type: Number, min: 0, max: 100, default: 0 },
      writing: { type: Number, min: 0, max: 100, default: 0 },
      mathematics: { type: Number, min: 0, max: 100, default: 0 },
      science: { type: Number, min: 0, max: 100, default: 0 }
    },
    cognitive: {
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      criticalThinking: { type: Number, min: 0, max: 100, default: 0 },
      creativity: { type: Number, min: 0, max: 100, default: 0 },
      communication: { type: Number, min: 0, max: 100, default: 0 },
      leadership: { type: Number, min: 0, max: 100, default: 0 },
      teamwork: { type: Number, min: 0, max: 100, default: 0 }
    },
    interpersonal: {
      leadership: { type: Number, min: 0, max: 100, default: 0 },
      teamwork: { type: Number, min: 0, max: 100, default: 0 },
      communication: { type: Number, min: 0, max: 100, default: 0 },
      networking: { type: Number, min: 0, max: 100, default: 0 },
      mentoring: { type: Number, min: 0, max: 100, default: 0 },
      publicSpeaking: { type: Number, min: 0, max: 100, default: 0 }
    },
    interests: {
      technology: { type: Number, min: 0, max: 100, default: 0 },
      business: { type: Number, min: 0, max: 100, default: 0 },
      arts: { type: Number, min: 0, max: 100, default: 0 },
      science: { type: Number, min: 0, max: 100, default: 0 },
      healthcare: { type: Number, min: 0, max: 100, default: 0 },
      education: { type: Number, min: 0, max: 100, default: 0 },
      social: { type: Number, min: 0, max: 100, default: 0 }
    }
  },
  
  // Career Recommendations
  careerRecommendations: [{
    careerTitle: { type: String, required: true },
    fitScore: { type: Number, min: 0, max: 100, required: true },
    category: { type: String, required: true },
    description: { type: String },
    requiredSkills: [String],
    salaryRange: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'INR' }
    },
    jobGrowth: String,
    reason: String,
    updatedAt: { type: Date, default: Date.now }
  }],
  
  // Learning Pathway
  learningPathway: [{
    careerTitle: { type: String, required: true },
    skill: { type: String, required: true },
    currentLevel: { type: Number, min: 0, max: 100, default: 0 },
    targetLevel: { type: Number, min: 0, max: 100, default: 100 },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    resourceLinks: [{
      title: String,
      url: String,
      platform: String,
      duration: String,
      completed: { type: Boolean, default: false },
      completedAt: Date
    }],
    progress: { type: Number, min: 0, max: 100, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  }],
  
  // Skill Progress Tracking
  skillProgress: [{
    skill: { type: String, required: true },
    currentScore: { type: Number, min: 0, max: 100, default: 0 },
    targetScore: { type: Number, min: 0, max: 100, default: 100 },
    improvementRate: { type: Number, default: 0 }, // Points improved per month
    lastUpdated: { type: Date, default: Date.now },
    milestones: [{
      description: String,
      achievedAt: Date,
      score: Number
    }]
  }],
  
  // Assessment Completion Status
  assessmentStatus: {
    personalityCompleted: { type: Boolean, default: false },
    skillsCompleted: { type: Boolean, default: false },
    interestsCompleted: { type: Boolean, default: false },
    lastAssessmentDate: Date
  },
  
  // Job Market Tracking
  savedJobs: [{
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting' },
    savedAt: { type: Date, default: Date.now },
    status: { 
      type: String, 
      enum: ['saved', 'applied', 'interview', 'rejected', 'accepted'], 
      default: 'saved' 
    },
    notes: String,
    applicationDate: Date
  }],
  
  // Market Insights Preferences
  marketPreferences: {
    preferredLocations: [{
      city: String,
      state: String,
      priority: { type: Number, default: 1 }
    }],
    salaryExpectations: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'INR' }
    },
    jobTypes: [{
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']
    }],
    remoteWork: { type: Boolean, default: false },
    notificationsEnabled: { type: Boolean, default: true }
  },
  
  // Progress Analytics
  progressMetrics: {
    totalModulesCompleted: { type: Number, default: 0 },
    totalHoursLearned: { type: Number, default: 0 },
    skillsImproved: { type: Number, default: 0 },
    milestones: [{
      title: String,
      description: String,
      achievedAt: Date,
      category: { type: String, enum: ['skill', 'learning', 'career', 'job'] }
    }],
    weeklyGoals: {
      hoursTarget: { type: Number, default: 5 },
      modulesTarget: { type: Number, default: 2 },
      currentWeekHours: { type: Number, default: 0 },
      currentWeekModules: { type: Number, default: 0 },
      weekStartDate: Date
    }
  },
  
  // Feedback and Ratings
  feedback: [{
    type: { type: String, enum: ['resource', 'job', 'recommendation', 'platform'] },
    targetId: String, // ID of the item being rated
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  
  // Platform Data
  profileCompletion: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },
  totalLogins: {
    type: Number,
    default: 0
  },
  
  // Preferences
  preferredLanguage: {
    type: String,
    enum: ['english', 'hindi', 'bengali', 'tamil', 'telugu', 'marathi', 'gujarati', 'kannada', 'malayalam', 'punjabi', 'odia', 'assamese'],
    default: 'english'
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true }
  },
  
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['student', 'counselor', 'admin'],
    default: 'student'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for age
userSchema.virtual('age').get(function() {
  if (this.dateOfBirth) {
    return Math.floor((Date.now() - this.dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  }
  return null;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash password if it's modified
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to update last active time
userSchema.methods.updateLastActive = function() {
  this.lastActiveAt = new Date();
  this.totalLogins += 1;
  return this.save();
};

// Method to calculate profile completion
userSchema.methods.calculateProfileCompletion = function() {
  const requiredFields = [
    'firstName', 'lastName', 'email', 'dateOfBirth', 'gender',
    'state', 'city', 'currentEducationLevel'
  ];
  
  const optionalFields = [
    'phone', 'pincode', 'stream', 'currentYear', 'institution', 'careerInterests'
  ];
  
  let completedRequired = 0;
  let completedOptional = 0;
  
  requiredFields.forEach(field => {
    const value = this[field];
    if (Array.isArray(value)) {
      if (value && value.length > 0) completedRequired++;
    } else {
      if (value && value !== '') completedRequired++;
    }
  });
  
  optionalFields.forEach(field => {
    const value = this[field];
    if (Array.isArray(value)) {
      if (value && value.length > 0) completedOptional++;
    } else {
      if (value && value !== '') completedOptional++;
    }
  });
  
  // Required fields are worth 80%, optional fields are worth 20%
  const requiredPercentage = (completedRequired / requiredFields.length) * 80;
  const optionalPercentage = (completedOptional / optionalFields.length) * 20;
  
  this.profileCompletion = Math.round(requiredPercentage + optionalPercentage);
  return this.profileCompletion;
};

// Index for performance
userSchema.index({ state: 1, city: 1 });
userSchema.index({ currentEducationLevel: 1 });
userSchema.index({ lastActiveAt: -1 });

module.exports = mongoose.model('User', userSchema);