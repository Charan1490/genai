const express = require('express');
const User = require('../models/User');
const CareerTemplate = require('../models/CareerTemplate');
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   POST /api/assessments/personality
// @desc    Submit personality assessment
// @access  Private
router.post('/personality', auth, [
  body('answers').isArray().withMessage('Answers must be an array'),
  body('answers.*.questionId').isInt().withMessage('Question ID must be a number'),
  body('answers.*.score').isInt({ min: 1, max: 5 }).withMessage('Score must be between 1 and 5'),
  body('answers.*.trait').isString().withMessage('Trait must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { answers } = req.body;
    const userId = req.user.userId;

    // Calculate Big Five personality traits from answers
    const personalityScores = calculatePersonalityScores(answers);

    // Update user with personality results
    const user = await User.findByIdAndUpdate(
      userId,
      {
        personalityTraits: personalityScores,
        'assessmentStatus.personalityCompleted': true,
        'assessmentStatus.lastAssessmentDate': new Date()
      },
      { new: true, select: '-password' }
    );

    res.json({
      status: 'success',
      message: 'Personality assessment completed successfully',
      data: {
        personalityTraits: user.personalityTraits,
        assessmentStatus: user.assessmentStatus
      }
    });

  } catch (error) {
    console.error('Personality assessment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/assessments/skills
// @desc    Submit skills assessment
// @access  Private
router.post('/skills', auth, [
  body('answers').isArray().withMessage('Answers must be an array'),
  body('answers.*.category').isIn(['technical', 'cognitive', 'interpersonal']).withMessage('Invalid category'),
  body('answers.*.skill').isString().withMessage('Skill must be a string'),
  body('answers.*.score').isInt({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { answers } = req.body;
    const userId = req.user.userId;

    // Process skills assessment answers
    const skillsResults = processSkillsAssessment(answers);

    // Update user with skills results
    const user = await User.findByIdAndUpdate(
      userId,
      {
        'skillsAssessment.technical': skillsResults.technical,
        'skillsAssessment.cognitive': skillsResults.cognitive,
        'skillsAssessment.interpersonal': skillsResults.interpersonal,
        'assessmentStatus.skillsCompleted': true,
        'assessmentStatus.lastAssessmentDate': new Date()
      },
      { new: true, select: '-password' }
    );

    res.json({
      status: 'success',
      message: 'Skills assessment completed successfully',
      data: {
        skillsAssessment: user.skillsAssessment,
        assessmentStatus: user.assessmentStatus
      }
    });

  } catch (error) {
    console.error('Skills assessment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/assessments/interests
// @desc    Submit interests assessment
// @access  Private
router.post('/interests', auth, [
  body('answers').isArray().withMessage('Answers must be an array'),
  body('answers.*.interest').isString().withMessage('Interest must be a string'),
  body('answers.*.score').isInt({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { answers } = req.body;
    const userId = req.user.userId;

    // Process interests assessment
    const interestsResults = processInterestsAssessment(answers);

    // Update user with interests results
    const user = await User.findByIdAndUpdate(
      userId,
      {
        'skillsAssessment.interests': interestsResults,
        'assessmentStatus.interestsCompleted': true,
        'assessmentStatus.lastAssessmentDate': new Date()
      },
      { new: true, select: '-password' }
    );

    // Generate career recommendations if all assessments are complete
    if (user.assessmentStatus.personalityCompleted && 
        user.assessmentStatus.skillsCompleted && 
        user.assessmentStatus.interestsCompleted) {
      
      const recommendations = await generateCareerRecommendations(user);
      
      // Update user with recommendations
      await User.findByIdAndUpdate(userId, {
        careerRecommendations: recommendations
      });

      return res.json({
        status: 'success',
        message: 'Interests assessment completed and career recommendations generated',
        data: {
          skillsAssessment: user.skillsAssessment,
          assessmentStatus: user.assessmentStatus,
          careerRecommendations: recommendations
        }
      });
    }

    res.json({
      status: 'success',
      message: 'Interests assessment completed successfully',
      data: {
        skillsAssessment: user.skillsAssessment,
        assessmentStatus: user.assessmentStatus
      }
    });

  } catch (error) {
    console.error('Interests assessment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/assessments/career-recommendations
// @desc    Get career recommendations for user
// @access  Private
router.get('/career-recommendations', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Check if all assessments are completed
    if (!user.assessmentStatus.personalityCompleted || 
        !user.assessmentStatus.skillsCompleted || 
        !user.assessmentStatus.interestsCompleted) {
      
      return res.status(400).json({
        status: 'error',
        message: 'Please complete all assessments first',
        data: {
          assessmentStatus: user.assessmentStatus
        }
      });
    }

    // Generate fresh recommendations if none exist
    let recommendations = user.careerRecommendations;
    
    if (!recommendations || recommendations.length === 0) {
      recommendations = await generateCareerRecommendations(user);
      
      // Update user with new recommendations
      await User.findByIdAndUpdate(userId, {
        careerRecommendations: recommendations
      });
    }

    res.json({
      status: 'success',
      data: {
        recommendations,
        userProfile: {
          personalityTraits: user.personalityTraits,
          skillsAssessment: user.skillsAssessment,
          assessmentStatus: user.assessmentStatus
        }
      }
    });

  } catch (error) {
    console.error('Career recommendations error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/assessments/status
// @desc    Get assessment completion status
// @access  Private
router.get('/status', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).select('assessmentStatus personalityTraits skillsAssessment');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        assessmentStatus: user.assessmentStatus,
        hasPersonalityData: !!user.personalityTraits?.openness,
        hasSkillsData: !!user.skillsAssessment?.technical,
        hasInterestsData: !!user.skillsAssessment?.interests
      }
    });

  } catch (error) {
    console.error('Assessment status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// Helper function to calculate Big Five personality traits
function calculatePersonalityScores(answers) {
  const traits = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0
  };

  // Map question responses to traits (simplified)
  answers.forEach(answer => {
    const score = answer.score;
    const questionId = answer.questionId;
    
    // Simple mapping based on question ID ranges
    if (questionId <= 10) {
      traits.openness += score * 4;
    } else if (questionId <= 20) {
      traits.conscientiousness += score * 4;
    } else if (questionId <= 30) {
      traits.extraversion += score * 4;
    } else if (questionId <= 40) {
      traits.agreeableness += score * 4;
    } else {
      traits.neuroticism += score * 4;
    }
  });

  // Normalize scores to 0-100 range
  Object.keys(traits).forEach(trait => {
    traits[trait] = Math.min(100, Math.max(0, traits[trait]));
  });

  return traits;
}

// Helper function to process skills assessment
function processSkillsAssessment(answers) {
  const skills = {
    technical: {
      programming: 0,
      dataAnalysis: 0,
      design: 0,
      writing: 0,
      mathematics: 0,
      science: 0
    },
    cognitive: {
      problemSolving: 0,
      criticalThinking: 0,
      creativity: 0,
      communication: 0,
      leadership: 0,
      teamwork: 0
    },
    interpersonal: {
      leadership: 0,
      teamwork: 0,
      communication: 0,
      networking: 0,
      mentoring: 0,
      publicSpeaking: 0
    }
  };

  answers.forEach(answer => {
    const { category, skill, score } = answer;
    if (skills[category]) {
      // Normalize skill name to camelCase for matching
      const normalizedSkill = skill.replace(/\s+/g, '').toLowerCase();
      const matchingKey = Object.keys(skills[category]).find(key => 
        key.toLowerCase() === normalizedSkill || 
        key.toLowerCase().includes(normalizedSkill) ||
        normalizedSkill.includes(key.toLowerCase())
      );
      
      if (matchingKey) {
        skills[category][matchingKey] = score;
      } else {
        // If no exact match, create dynamic skill entry
        const skillKey = skill.replace(/\s+/g, '').charAt(0).toLowerCase() + skill.replace(/\s+/g, '').slice(1);
        skills[category][skillKey] = score;
      }
    }
  });

  return skills;
}

// Helper function to process interests assessment
function processInterestsAssessment(answers) {
  const interests = {
    technology: 0,
    business: 0,
    arts: 0,
    science: 0,
    healthcare: 0,
    education: 0,
    social: 0
  };

  answers.forEach(answer => {
    const { interest, score } = answer;
    if (interests.hasOwnProperty(interest)) {
      interests[interest] = score;
    }
  });

  return interests;
}

// Helper function to generate career recommendations
async function generateCareerRecommendations(user) {
  try {
    // Return static recommendations for now
    return getStaticCareerRecommendations(user);
  } catch (error) {
    console.error('Error generating career recommendations:', error);
    return getStaticCareerRecommendations(user);
  }
}

// Helper function to get static career recommendations
function getStaticCareerRecommendations(user) {
  const staticCareers = [
    {
      careerTitle: "Software Developer",
      fitScore: 85,
      category: "Technology",
      description: "Design, develop, and maintain software applications and systems.",
      requiredSkills: ["Programming", "Problem Solving", "Logic"],
      salaryRange: { min: 400000, max: 800000 },
      jobGrowth: "Very High",
      reason: "Strong match based on technical interests and logical thinking skills"
    },
    {
      careerTitle: "Data Scientist",
      fitScore: 78,
      category: "Technology",
      description: "Analyze complex data to help organizations make informed decisions.",
      requiredSkills: ["Mathematics", "Programming", "Analytics"],
      salaryRange: { min: 600000, max: 1200000 },
      jobGrowth: "Very High",
      reason: "Good fit for analytical mindset and mathematical skills"
    },
    {
      careerTitle: "Digital Marketing Specialist",
      fitScore: 72,
      category: "Business",
      description: "Create and manage online marketing campaigns and strategies.",
      requiredSkills: ["Communication", "Creativity", "Analytics"],
      salaryRange: { min: 300000, max: 600000 },
      jobGrowth: "High",
      reason: "Aligns with creative and communication strengths"
    },
    {
      careerTitle: "UX/UI Designer",
      fitScore: 68,
      category: "Arts & Design",
      description: "Design user interfaces and improve user experience for digital products.",
      requiredSkills: ["Design", "Creativity", "User Research"],
      salaryRange: { min: 400000, max: 700000 },
      jobGrowth: "High",
      reason: "Great match for creative and design-oriented thinking"
    },
    {
      careerTitle: "Business Analyst",
      fitScore: 65,
      category: "Business",
      description: "Analyze business processes and recommend improvements.",
      requiredSkills: ["Analysis", "Communication", "Problem Solving"],
      salaryRange: { min: 500000, max: 900000 },
      jobGrowth: "Moderate",
      reason: "Good fit for analytical and problem-solving skills"
    }
  ];

  // Personalize based on user's highest interests
  if (user.skillsAssessment?.interests) {
    const userInterests = user.skillsAssessment.interests;
    const topInterest = Object.keys(userInterests).reduce((a, b) => 
      userInterests[a] > userInterests[b] ? a : b
    );

    return staticCareers.slice(0, 5).map(career => ({
      ...career,
      reason: `${career.reason}. Particularly recommended due to your strong ${topInterest} interests.`
    }));
  }

  return staticCareers.slice(0, 5);
}

// @route   GET /api/assessments/recommendations
// @desc    Get career recommendations based on completed assessments
// @access  Private
router.get('/recommendations', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Check if user has completed assessments
    if (!user.assessmentStatus.personalityCompleted || 
        !user.assessmentStatus.skillsCompleted || 
        !user.assessmentStatus.interestsCompleted) {
      return res.status(400).json({
        status: 'error',
        message: 'Please complete all assessments before getting recommendations'
      });
    }

    // Generate career recommendations
    const recommendations = await generateCareerRecommendations(user);

    res.json({
      status: 'success',
      data: {
        recommendations,
        generatedAt: new Date().toISOString(),
        basedOn: {
          personality: user.personalityTraits,
          skills: user.skillsAssessment,
          interests: user.skillsAssessment.interests
        }
      }
    });

  } catch (error) {
    console.error('Career recommendations error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

module.exports = router;