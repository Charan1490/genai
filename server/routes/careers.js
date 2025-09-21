const express = require('express');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/careers
// @desc    Get available career paths
// @access  Public (with optional auth for personalization)
router.get('/', optionalAuth, async (req, res) => {
  try {
    // Mock career data - In real implementation, this would come from database
    const careers = [
      {
        id: 1,
        title: 'Software Engineer',
        category: 'Technology',
        description: 'Design, develop, and maintain software applications',
        averageSalary: '₹6-15 LPA',
        demandLevel: 'Very High',
        skillsRequired: ['Programming', 'Problem Solving', 'Software Development'],
        educationPath: ['Computer Science', 'Information Technology'],
        growth: 'Excellent',
        location: 'Bangalore, Hyderabad, Pune, Delhi'
      },
      {
        id: 2,
        title: 'Data Scientist',
        category: 'Technology',
        description: 'Analyze complex data to help organizations make decisions',
        averageSalary: '₹8-20 LPA',
        demandLevel: 'Very High',
        skillsRequired: ['Statistics', 'Python/R', 'Machine Learning'],
        educationPath: ['Computer Science', 'Statistics', 'Mathematics'],
        growth: 'Excellent',
        location: 'Bangalore, Mumbai, Delhi, Hyderabad'
      },
      {
        id: 3,
        title: 'Digital Marketing Specialist',
        category: 'Marketing',
        description: 'Create and manage online marketing campaigns',
        averageSalary: '₹3-8 LPA',
        demandLevel: 'High',
        skillsRequired: ['SEO/SEM', 'Content Marketing', 'Analytics'],
        educationPath: ['Marketing', 'Mass Communication', 'Business'],
        growth: 'Good',
        location: 'Mumbai, Delhi, Bangalore, Pune'
      },
      {
        id: 4,
        title: 'Chartered Accountant',
        category: 'Finance',
        description: 'Handle financial auditing, taxation, and advisory services',
        averageSalary: '₹6-25 LPA',
        demandLevel: 'High',
        skillsRequired: ['Accounting', 'Taxation', 'Financial Analysis'],
        educationPath: ['Commerce', 'CA Foundation', 'CA Final'],
        growth: 'Excellent',
        location: 'Mumbai, Delhi, Chennai, Kolkata'
      },
      {
        id: 5,
        title: 'Doctor (MBBS)',
        category: 'Healthcare',
        description: 'Diagnose and treat patients in various medical specialties',
        averageSalary: '₹8-30 LPA',
        demandLevel: 'High',
        skillsRequired: ['Medical Knowledge', 'Patient Care', 'Communication'],
        educationPath: ['NEET', 'MBBS', 'Specialization'],
        growth: 'Excellent',
        location: 'All major cities and towns'
      }
    ];

    // If user is authenticated, we could personalize recommendations
    let personalizedRecommendations = [];
    if (req.user) {
      // Mock personalized recommendations based on user profile
      personalizedRecommendations = careers.slice(0, 3).map(career => ({
        ...career,
        matchScore: Math.floor(Math.random() * 30) + 70, // 70-100% match
        reason: 'Based on your interests and education background'
      }));
    }

    res.json({
      status: 'success',
      data: {
        careers,
        personalizedRecommendations,
        total: careers.length,
        categories: ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Engineering', 'Arts']
      }
    });

  } catch (error) {
    console.error('Get careers error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/careers/:id
// @desc    Get detailed information about a specific career
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const careerId = parseInt(req.params.id);
    
    // Mock detailed career data
    const careerDetails = {
      1: {
        id: 1,
        title: 'Software Engineer',
        category: 'Technology',
        description: 'Software engineers design, develop, test, and maintain software applications and systems.',
        detailedDescription: 'As a software engineer, you will work on creating innovative solutions through code. This involves analyzing user requirements, designing software architecture, writing clean and efficient code, testing applications, and maintaining existing systems.',
        averageSalary: '₹6-15 LPA',
        salaryRange: {
          fresher: '₹3-6 LPA',
          experienced: '₹8-15 LPA',
          senior: '₹15-30 LPA'
        },
        demandLevel: 'Very High',
        skillsRequired: [
          'Programming Languages (Java, Python, JavaScript)',
          'Problem Solving',
          'Data Structures and Algorithms',
          'Software Development Life Cycle',
          'Version Control (Git)',
          'Database Management'
        ],
        educationPath: [
          'Bachelor\'s in Computer Science/IT',
          'Coding Bootcamps',
          'Self-learning with certifications'
        ],
        careerProgression: [
          'Junior Developer (0-2 years)',
          'Software Engineer (2-5 years)',
          'Senior Software Engineer (5-8 years)',
          'Tech Lead/Architect (8+ years)'
        ],
        workEnvironment: 'Office-based or Remote, Collaborative teams, Agile methodologies',
        pros: [
          'High demand and job security',
          'Excellent salary potential',
          'Remote work opportunities',
          'Continuous learning and growth'
        ],
        cons: [
          'Can be stressful with tight deadlines',
          'Requires constant skill updates',
          'Long hours during project deadlines'
        ],
        topCompanies: ['TCS', 'Infosys', 'Google', 'Microsoft', 'Amazon', 'Flipkart'],
        location: 'Bangalore, Hyderabad, Pune, Delhi, Mumbai',
        futureOutlook: 'Excellent growth prospects with emerging technologies like AI, IoT, and Cloud Computing'
      }
    };

    const career = careerDetails[careerId];
    
    if (!career) {
      return res.status(404).json({
        status: 'error',
        message: 'Career not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        career
      }
    });

  } catch (error) {
    console.error('Get career details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/careers/search
// @desc    Search careers by skills, interests, or keywords
// @access  Public
router.get('/search/:query', async (req, res) => {
  try {
    const query = req.params.query.toLowerCase();
    
    // Mock search functionality
    const allCareers = [
      {
        id: 1,
        title: 'Software Engineer',
        category: 'Technology',
        keywords: ['programming', 'coding', 'software', 'development', 'technology']
      },
      {
        id: 2,
        title: 'Data Scientist',
        category: 'Technology',
        keywords: ['data', 'analytics', 'machine learning', 'statistics', 'python']
      },
      {
        id: 3,
        title: 'Digital Marketing Specialist',
        category: 'Marketing',
        keywords: ['marketing', 'digital', 'seo', 'social media', 'advertising']
      }
    ];

    const searchResults = allCareers.filter(career => 
      career.title.toLowerCase().includes(query) ||
      career.category.toLowerCase().includes(query) ||
      career.keywords.some(keyword => keyword.includes(query))
    );

    res.json({
      status: 'success',
      data: {
        results: searchResults,
        query,
        count: searchResults.length
      }
    });

  } catch (error) {
    console.error('Search careers error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

module.exports = router;