const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const JobPosting = require('../models/JobPosting');
const MarketInsight = require('../models/MarketInsight');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { body, validationResult, query } = require('express-validator');

// Job Market Data Service - Simulated API calls
class JobMarketService {
  
  // Simulate fetching jobs from external APIs
  static async fetchLatestJobs(careerCategory, location = null, limit = 10) {
    try {
      // In a real implementation, this would call external APIs like:
      // - Indeed API, LinkedIn API, Naukri API, etc.
      // For now, we'll return jobs from our database and supplement with simulated data
      
      let query = { 
        careerCategory: { $regex: new RegExp(careerCategory, 'i') },
        isActive: true,
        postedDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
      };
      
      if (location) {
        query['location.city'] = { $regex: new RegExp(location, 'i') };
      }
      
      const existingJobs = await JobPosting.find(query)
        .sort({ postedDate: -1 })
        .limit(limit);
      
      // If we have fewer than requested, simulate some additional jobs
      if (existingJobs.length < limit) {
        const simulatedJobs = this.generateSimulatedJobs(
          careerCategory, 
          location || 'Bangalore', 
          limit - existingJobs.length
        );
        return [...existingJobs, ...simulatedJobs];
      }
      
      return existingJobs;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      return [];
    }
  }
  
  // Generate simulated job data for demonstration
  static generateSimulatedJobs(careerCategory, location, count) {
    const companies = [
      'TCS', 'Infosys', 'Wipro', 'Accenture', 'IBM', 'Microsoft', 'Google', 'Amazon',
      'Flipkart', 'Paytm', 'Zomato', 'Swiggy', 'BYJU\'S', 'Unacademy', 'PhonePe'
    ];
    
    const skills = {
      'Software Engineer': ['JavaScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker'],
      'Data Scientist': ['Python', 'Machine Learning', 'SQL', 'Tableau', 'TensorFlow', 'R'],
      'Product Manager': ['Product Strategy', 'Analytics', 'Agile', 'User Research', 'SQL'],
      'UI/UX Designer': ['Figma', 'Adobe XD', 'Sketch', 'Prototyping', 'User Research'],
      'Digital Marketing': ['Google Ads', 'SEO', 'Social Media', 'Analytics', 'Content Marketing']
    };
    
    const jobs = [];
    
    for (let i = 0; i < count; i++) {
      const company = companies[Math.floor(Math.random() * companies.length)];
      const baseSkills = skills[careerCategory] || ['Communication', 'Problem Solving', 'Team Work'];
      
      jobs.push({
        _id: new mongoose.Types.ObjectId(), // Add proper MongoDB ObjectId
        title: `${careerCategory} - ${company}`,
        company: company,
        location: {
          city: location,
          state: this.getStateFromCity(location),
          country: 'India'
        },
        salary: {
          min: Math.floor(Math.random() * 500000) + 300000,
          max: Math.floor(Math.random() * 1000000) + 800000,
          currency: 'INR',
          period: 'annually'
        },
        description: `Exciting opportunity for ${careerCategory} at ${company}. Join our dynamic team and work on cutting-edge projects.`,
        requirements: {
          skills: baseSkills.slice(0, Math.floor(Math.random() * 4) + 2),
          experience: {
            min: Math.floor(Math.random() * 3),
            max: Math.floor(Math.random() * 5) + 3
          },
          education: 'Bachelor\'s degree in relevant field'
        },
        careerCategory: careerCategory,
        postedDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random date within last week
        source: 'Simulated',
        isActive: true
      });
    }
    
    return jobs;
  }
  
  static getStateFromCity(city) {
    const cityStateMap = {
      'Bangalore': 'Karnataka',
      'Mumbai': 'Maharashtra',
      'Delhi': 'Delhi',
      'Hyderabad': 'Telangana',
      'Chennai': 'Tamil Nadu',
      'Pune': 'Maharashtra',
      'Kolkata': 'West Bengal',
      'Ahmedabad': 'Gujarat',
      'Jaipur': 'Rajasthan',
      'Surat': 'Gujarat'
    };
    return cityStateMap[city] || 'Unknown';
  }
  
  // Generate market insights
  static async generateMarketInsights(careerCategory, location) {
    try {
      // Count recent jobs for this career
      const recentJobs = await JobPosting.countDocuments({
        careerCategory: { $regex: new RegExp(careerCategory, 'i') },
        'location.city': { $regex: new RegExp(location, 'i') },
        postedDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      });
      
      // Get salary statistics
      const salaryStats = await JobPosting.aggregate([
        {
          $match: {
            careerCategory: { $regex: new RegExp(careerCategory, 'i') },
            'location.city': { $regex: new RegExp(location, 'i') }
          }
        },
        {
          $group: {
            _id: null,
            avgMin: { $avg: '$salary.min' },
            avgMax: { $avg: '$salary.max' },
            minSalary: { $min: '$salary.min' },
            maxSalary: { $max: '$salary.max' }
          }
        }
      ]);
      
      const salary = salaryStats[0] || { avgMin: 400000, avgMax: 800000, minSalary: 300000, maxSalary: 1200000 };
      
      // Determine demand level based on job count
      let demandLevel = 'Low';
      if (recentJobs > 50) demandLevel = 'Very High';
      else if (recentJobs > 30) demandLevel = 'High';
      else if (recentJobs > 15) demandLevel = 'Medium';
      else if (recentJobs > 5) demandLevel = 'Low';
      
      return {
        careerCategory,
        location: { city: location, state: this.getStateFromCity(location) },
        insights: {
          demandLevel,
          trendingSkills: this.getTrendingSkills(careerCategory),
          salaryTrends: {
            average: Math.round((salary.avgMin + salary.avgMax) / 2),
            median: Math.round((salary.avgMin + salary.avgMax) / 2),
            range: {
              min: salary.minSalary || 300000,
              max: salary.maxSalary || 1200000
            },
            growth: Math.random() * 20 - 5, // Random growth between -5% to 15%
            currency: 'INR'
          },
          jobVolume: {
            totalJobs: recentJobs + Math.floor(Math.random() * 100),
            newJobsThisWeek: Math.floor(recentJobs * 0.3),
            newJobsThisMonth: recentJobs,
            growthRate: Math.random() * 30 - 10 // Random growth between -10% to 20%
          }
        }
      };
    } catch (error) {
      console.error('Error generating market insights:', error);
      return null;
    }
  }
  
  static getTrendingSkills(careerCategory) {
    const trendingSkills = {
      'Software Engineer': [
        { skill: 'React', growth: 25, priority: 'High' },
        { skill: 'AWS', growth: 30, priority: 'High' },
        { skill: 'Docker', growth: 20, priority: 'Medium' },
        { skill: 'Kubernetes', growth: 35, priority: 'High' }
      ],
      'Data Scientist': [
        { skill: 'Machine Learning', growth: 40, priority: 'High' },
        { skill: 'TensorFlow', growth: 25, priority: 'High' },
        { skill: 'Python', growth: 15, priority: 'Medium' },
        { skill: 'MLOps', growth: 50, priority: 'High' }
      ],
      'Product Manager': [
        { skill: 'Data Analytics', growth: 30, priority: 'High' },
        { skill: 'User Research', growth: 20, priority: 'Medium' },
        { skill: 'Agile', growth: 15, priority: 'Medium' },
        { skill: 'AI/ML Knowledge', growth: 45, priority: 'High' }
      ]
    };
    
    return trendingSkills[careerCategory] || [
      { skill: 'Communication', growth: 10, priority: 'Medium' },
      { skill: 'Problem Solving', growth: 12, priority: 'Medium' }
    ];
  }
}

// GET /search - Job search with filters (alias for /jobs)
router.get('/search', [
  auth,
  query('career').optional().isString(),
  query('query').optional().isString(), // Accept 'query' as alias for 'career'
  query('location').optional().isString(),
  query('city').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('experience').optional().isString(), // Changed to string to handle "0-1", "1-3" format
  query('jobType').optional().isString(),
  query('salaryRange').optional().isString(),
  query('minSalary').optional().isInt({ min: 0 }),
  query('maxSalary').optional().isInt({ min: 0 }),
  query('remote').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parameters',
        errors: errors.array()
      });
    }

    const { 
      career, 
      query: searchQuery, 
      location, 
      city, 
      limit = 10, 
      experience, 
      jobType,
      salaryRange,
      minSalary, 
      maxSalary, 
      remote 
    } = req.query;
    
    // Use 'query' parameter as 'career' if 'career' is not provided
    const jobCategory = career || searchQuery || 'technology';
    
    // Build filter object
    const filters = {};
    
    if (jobCategory) {
      filters.careerCategory = new RegExp(jobCategory, 'i');
    }
    
    if (location || city) {
      const locationFilter = location || city;
      filters.$or = [
        { 'location.city': new RegExp(locationFilter, 'i') },
        { 'location.state': new RegExp(locationFilter, 'i') }
      ];
    }
    
    if (minSalary || maxSalary) {
      filters['salary.min'] = {};
      if (minSalary) filters['salary.min'].$gte = parseInt(minSalary);
      if (maxSalary) filters['salary.max'] = { $lte: parseInt(maxSalary) };
    }
    
    if (experience) {
      filters['requirements.experience.min'] = { $lte: parseInt(experience) };
    }
    
    if (remote !== undefined) {
      filters.employmentType = remote === 'true' ? 'Remote' : { $ne: 'Remote' };
    }

    const jobs = await JobPosting.find(filters).limit(parseInt(limit));
    
    // If no jobs found in database, return simulated jobs
    let finalJobs = jobs;
    if (jobs.length === 0) {
      finalJobs = await JobMarketService.fetchLatestJobs(jobCategory, location || city, parseInt(limit));
    }
    
    res.json({
      success: true,
      jobs: finalJobs,
      count: finalJobs.length,
      filters: req.query,
      source: jobs.length > 0 ? 'database' : 'simulated'
    });
  } catch (error) {
    console.error('Job search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search jobs',
      error: error.message
    });
  }
});

// GET /jobs - Get job postings with filters
router.get('/jobs', [
  auth,
  query('career').optional().isString(),
  query('city').optional().isString(),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('experience').optional().isInt({ min: 0, max: 20 }),
  query('salaryMin').optional().isInt({ min: 0 }),
  query('remote').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { career, city, limit = 20, experience, salaryMin, remote } = req.query;
    const user = await User.findById(req.user.userId);
    
    // Build query
    let query = { isActive: true };
    
    if (career) {
      query.careerCategory = { $regex: new RegExp(career, 'i') };
    }
    
    if (city) {
      query['location.city'] = { $regex: new RegExp(city, 'i') };
    }
    
    if (experience) {
      query['requirements.experience.min'] = { $lte: parseInt(experience) };
    }
    
    if (salaryMin) {
      query['salary.min'] = { $gte: parseInt(salaryMin) };
    }
    
    if (remote === 'true') {
      query['location.remote'] = true;
    }
    
    // Fetch jobs from database
    let jobs = await JobPosting.find(query)
      .sort({ postedDate: -1 })
      .limit(parseInt(limit));
    
    // If not enough jobs found, supplement with API data
    if (jobs.length < limit && career) {
      const additionalJobs = await JobMarketService.fetchLatestJobs(
        career, 
        city, 
        limit - jobs.length
      );
      jobs = [...jobs, ...additionalJobs];
    }
    
    // Track user saved jobs
    const savedJobIds = user.savedJobs.map(sj => sj.jobId?.toString());
    
    const jobsWithSaveStatus = jobs.map(job => ({
      ...job.toObject ? job.toObject() : job,
      isSaved: savedJobIds.includes(job._id?.toString())
    }));
    
    res.json({
      success: true,
      jobs: jobsWithSaveStatus,
      total: jobsWithSaveStatus.length,
      filters: { career, city, experience, salaryMin, remote }
    });
    
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /market-signals - Get market insights for user's careers
router.get('/market-signals', async (req, res) => {
  try {
    const { location, career } = req.query;
    
    // Return mock market signals
    const signals = {
      growthTrend: 'Increasing',
      demandLevel: 'High',
      trendingSkills: ['React', 'Node.js', 'AWS', 'Docker'],
      salaryGrowth: 12,
      jobOpenings: 1250,
      marketHeat: 85,
      competitionLevel: 'Medium',
      forecastedGrowth: '15% next year'
    };
    
    res.json({
      success: true,
      location: location || 'India',
      career: career || 'Technology',
      signals,
      lastUpdated: new Date()
    });
    
  } catch (error) {
    console.error('Error fetching market signals:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market signals',
      error: error.message
    });
  }
});

// POST /save - Save/bookmark a job (alias)
router.post('/save', [
  auth,
  body('jobId').notEmpty().withMessage('Job ID is required'),
  body('status').optional().isIn(['saved', 'applied', 'interview', 'rejected', 'accepted']),
  body('notes').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parameters',
        errors: errors.array()
      });
    }

    const { jobId, status = 'saved', notes } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Initialize savedJobs if it doesn't exist
    if (!user.savedJobs) {
      user.savedJobs = [];
    }
    
    // Check if job already saved
    const existingSavedJob = user.savedJobs.find(sj => sj.jobId?.toString() === jobId);
    
    if (existingSavedJob) {
      // Update existing saved job
      existingSavedJob.status = status;
      if (notes) existingSavedJob.notes = notes;
      existingSavedJob.updatedAt = new Date();
    } else {
      // Add new saved job
      user.savedJobs.push({
        jobId,
        status,
        notes,
        savedAt: new Date()
      });
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: `Job ${existingSavedJob ? 'updated' : 'saved'} successfully`,
      savedJobsCount: user.savedJobs.length
    });
    
  } catch (error) {
    console.error('Error saving job:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save job',
      error: error.message
    });
  }
});

// POST /save-job - Save/bookmark a job
router.post('/save-job', [
  auth,
  body('jobId').notEmpty().withMessage('Job ID is required'),
  body('status').optional().isIn(['saved', 'applied', 'interview', 'rejected', 'accepted']),
  body('notes').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { jobId, status = 'saved', notes } = req.body;
    const user = await User.findById(req.user.userId);
    
    // Check if job already saved
    const existingSavedJob = user.savedJobs.find(sj => sj.jobId?.toString() === jobId);
    
    if (existingSavedJob) {
      // Update existing saved job
      existingSavedJob.status = status;
      existingSavedJob.notes = notes || existingSavedJob.notes;
      if (status === 'applied') {
        existingSavedJob.applicationDate = new Date();
      }
    } else {
      // Add new saved job
      user.savedJobs.push({
        jobId: jobId,
        status: status,
        notes: notes,
        applicationDate: status === 'applied' ? new Date() : null
      });
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Job saved successfully',
      savedJob: user.savedJobs[user.savedJobs.length - 1]
    });
    
  } catch (error) {
    console.error('Error saving job:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /saved-jobs - Get user's saved jobs
router.get('/saved-jobs', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate('savedJobs.jobId');
    
    const savedJobs = user.savedJobs.map(savedJob => ({
      ...savedJob.toObject(),
      job: savedJob.jobId
    }));
    
    res.json({
      success: true,
      savedJobs: savedJobs,
      total: savedJobs.length
    });
    
  } catch (error) {
    console.error('Error fetching saved jobs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /feedback - Submit feedback on job recommendations (alias)
router.post('/feedback', [
  auth,
  body('jobId').notEmpty().withMessage('Job ID is required'),
  body('applied').optional().isBoolean(),
  body('interviewReceived').optional().isBoolean(),
  body('feedback').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parameters',
        errors: errors.array()
      });
    }

    const { jobId, applied, interviewReceived, feedback } = req.body;
    const user = await User.findById(req.user.userId);
    
    // Add feedback
    user.feedback.push({
      targetId: jobId,
      type: 'job',
      rating: applied ? 5 : 3, // Simple rating based on whether they applied
      comment: feedback || 'Job application feedback',
      createdAt: new Date()
    });
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
    
  } catch (error) {
    console.error('Error submitting job feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback',
      error: error.message
    });
  }
});

// POST /job-feedback - Submit feedback on job recommendations
router.post('/job-feedback', [
  auth,
  body('jobId').notEmpty().withMessage('Job ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { jobId, rating, comment } = req.body;
    const user = await User.findById(req.user.userId);
    
    // Add feedback
    user.feedback.push({
      type: 'job',
      targetId: jobId,
      rating: rating,
      comment: comment
    });
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
    
  } catch (error) {
    console.error('Error submitting job feedback:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /trending-skills/:career - Get trending skills for a career
router.get('/trending-skills/:career', auth, async (req, res) => {
  try {
    const { career } = req.params;
    const trendingSkills = JobMarketService.getTrendingSkills(career);
    
    res.json({
      success: true,
      career: career,
      trendingSkills: trendingSkills
    });
    
  } catch (error) {
    console.error('Error fetching trending skills:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /market-insights - Get market insights for a career and location
router.get('/market-insights', [
  query('career').optional().isString(),
  query('location').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parameters',
        errors: errors.array()
      });
    }

    const { career, location } = req.query;
    
    // If no specific career is requested, return general market insights
    if (!career) {
      // Return general market insights for tech industry (most common)
      const generalInsights = {
        totalJobs: 15420,
        avgSalary: 650000,
        topCities: ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune'],
        growthRate: 12,
        inDemandSkills: ['JavaScript', 'Python', 'React', 'Node.js', 'AWS'],
        marketTrend: 'Growing',
        insights: {
          demandLevel: 'High',
          competitionLevel: 'Medium',
          salaryTrends: {
            average: 650000,
            median: 600000,
            range: { min: 300000, max: 1500000 },
            growth: '+8% YoY'
          },
          marketOutlook: 'Positive - Strong demand for tech skills continues',
          recommendations: [
            'Focus on cloud technologies and AI/ML skills',
            'Build strong portfolio with real projects',
            'Consider certifications in high-demand technologies'
          ]
        }
      };
      
      return res.status(200).json({
        success: true,
        data: generalInsights,
        message: 'General market insights retrieved successfully'
      });
    }
    
    // Find market insights for the specific career and location
    const filter = { careerCategory: new RegExp(career, 'i') };
    if (location) {
      filter.$or = [
        { 'location.city': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') }
      ];
    }
    
    const insights = await MarketInsight.findOne(filter);
    
    if (!insights) {
      // Return simulated insights if no data found
      const simulatedInsights = {
        demandLevel: 'Medium',
        trendingSkills: JobMarketService.getTrendingSkills(career).slice(0, 5),
        salaryTrends: {
          average: 600000,
          median: 550000,
          range: { min: 300000, max: 1200000 },
          growth: 12,
          currency: 'INR'
        },
        topCompanies: [
          { name: 'TCS', openings: 50, avgSalary: 500000 },
          { name: 'Infosys', openings: 40, avgSalary: 550000 },
          { name: 'Wipro', openings: 35, avgSalary: 480000 }
        ],
        jobVolume: {
          totalJobs: 200,
          newJobsThisWeek: 15,
          newJobsThisMonth: 60,
          growthRate: 8
        }
      };
      
      return res.json({
        success: true,
        insights: simulatedInsights,
        isSimulated: true
      });
    }
    
    res.json({
      success: true,
      insights: insights.insights
    });
    
  } catch (error) {
    console.error('Error fetching market insights:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch market insights',
      error: error.message
    });
  }
});

module.exports = router;