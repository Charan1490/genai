const mongoose = require('mongoose');

const jobPostingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    index: true
  },
  company: {
    type: String,
    required: true,
    index: true
  },
  location: {
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, default: 'India' },
    remote: { type: Boolean, default: false }
  },
  salary: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'INR' },
    period: { type: String, enum: ['hourly', 'monthly', 'annually'], default: 'annually' }
  },
  description: String,
  requirements: {
    skills: [String],
    experience: {
      min: { type: Number, default: 0 },
      max: Number
    },
    education: String,
    qualifications: [String]
  },
  benefits: [String],
  employmentType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
    default: 'Full-time'
  },
  careerCategory: {
    type: String,
    required: true,
    index: true
  },
  urgency: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  applicationUrl: String,
  postedDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  expiryDate: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  source: {
    type: String,
    default: 'Internal'
  },
  viewCount: {
    type: Number,
    default: 0
  },
  applicationCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
jobPostingSchema.index({ careerCategory: 1, 'location.city': 1 });
jobPostingSchema.index({ postedDate: -1 });
jobPostingSchema.index({ 'salary.min': 1, 'salary.max': 1 });
jobPostingSchema.index({ 'requirements.skills': 1 });

// Text search index
jobPostingSchema.index({ 
  title: 'text', 
  description: 'text', 
  company: 'text',
  'requirements.skills': 'text'
});

module.exports = mongoose.model('JobPosting', jobPostingSchema);