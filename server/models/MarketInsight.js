const mongoose = require('mongoose');

const marketInsightSchema = new mongoose.Schema({
  careerCategory: {
    type: String,
    required: true,
    index: true
  },
  location: {
    city: String,
    state: String,
    country: { type: String, default: 'India' }
  },
  insights: {
    demandLevel: {
      type: String,
      enum: ['Very Low', 'Low', 'Medium', 'High', 'Very High'],
      required: true
    },
    trendingSkills: [{
      skill: String,
      growth: Number, // percentage growth
      priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
    }],
    salaryTrends: {
      average: Number,
      median: Number,
      range: {
        min: Number,
        max: Number
      },
      growth: Number, // percentage growth compared to last period
      currency: { type: String, default: 'INR' }
    },
    topCompanies: [{
      name: String,
      openings: Number,
      avgSalary: Number
    }],
    skillGaps: [{
      skill: String,
      demandScore: Number, // 0-100
      supplyScore: Number, // 0-100
      gapScore: Number // demand - supply
    }],
    jobVolume: {
      totalJobs: Number,
      newJobsThisWeek: Number,
      newJobsThisMonth: Number,
      growthRate: Number // percentage
    }
  },
  analysisDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  dataSource: {
    type: String,
    default: 'Aggregated'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
marketInsightSchema.index({ careerCategory: 1, 'location.city': 1 });
marketInsightSchema.index({ analysisDate: -1 });
marketInsightSchema.index({ 'insights.demandLevel': 1 });

module.exports = mongoose.model('MarketInsight', marketInsightSchema);