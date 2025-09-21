const mongoose = require('mongoose');

const careerTemplateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Healthcare', 'Business', 'Arts & Design', 'Science', 'Education', 'Engineering', 'Finance', 'Media', 'Government']
  },
  description: {
    type: String,
    required: true
  },
  
  // Required skills and their minimum scores
  requiredSkills: {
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
  
  // Personality traits preferences
  preferredPersonality: {
    openness: { type: Number, min: 0, max: 100, default: 50 },
    conscientiousness: { type: Number, min: 0, max: 100, default: 50 },
    extraversion: { type: Number, min: 0, max: 100, default: 50 },
    agreeableness: { type: Number, min: 0, max: 100, default: 50 },
    neuroticism: { type: Number, min: 0, max: 100, default: 50 }
  },
  
  // Career details
  salaryRange: {
    entry: {
      min: { type: Number, required: true },
      max: { type: Number, required: true }
    },
    experienced: {
      min: { type: Number, required: true },
      max: { type: Number, required: true }
    },
    currency: { type: String, default: 'INR' }
  },
  
  jobGrowth: {
    type: String,
    enum: ['Very High', 'High', 'Moderate', 'Low', 'Very Low'],
    required: true
  },
  
  educationRequirements: [String],
  
  keySkills: [String],
  
  workEnvironment: {
    type: String,
    enum: ['Office', 'Remote', 'Hybrid', 'Field', 'Laboratory', 'Clinical', 'Mixed']
  },
  
  industryDemand: {
    type: String,
    enum: ['Very High', 'High', 'Moderate', 'Low', 'Very Low'],
    required: true
  },
  
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
careerTemplateSchema.index({ category: 1 });
careerTemplateSchema.index({ jobGrowth: 1 });
careerTemplateSchema.index({ industryDemand: 1 });

module.exports = mongoose.model('CareerTemplate', careerTemplateSchema);