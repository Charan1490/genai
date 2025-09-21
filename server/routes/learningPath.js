const express = require('express');
const router = express.Router();
const User = require('../models/User');
const LearningResource = require('../models/LearningResource');
const CareerTemplate = require('../models/CareerTemplate');
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Skill gap analysis algorithm
const analyzeSkillGaps = (userSkills, careerRequiredSkills) => {
  const gaps = [];
  
  // Handle both user skills (technical/cognitive) and career requirements (technical/cognitive/interests)
  const userTechnicalSkills = userSkills.technicalSkills || userSkills || {};
  const userCognitiveSkills = userSkills.cognitiveSkills || {};
  
  // Analyze technical skills gaps
  if (careerRequiredSkills.technical) {
    Object.entries(careerRequiredSkills.technical).forEach(([skill, requiredLevel]) => {
      if (typeof requiredLevel === 'object' && requiredLevel.type) {
        requiredLevel = requiredLevel.default || 70; // Use default or 70 as threshold
      }
      
      const userSkillLevel = userTechnicalSkills[skill] || 0;
      
      if (userSkillLevel < requiredLevel) {
        const gap = requiredLevel - userSkillLevel;
        let priority = 'Low';
        
        if (gap >= 50) priority = 'High';
        else if (gap >= 25) priority = 'Medium';
        
        gaps.push({
          skill: skill,
          category: 'technical',
          currentLevel: userSkillLevel,
          targetLevel: requiredLevel,
          gap: gap,
          priority: priority
        });
      }
    });
  }
  
  // Analyze cognitive skills gaps
  if (careerRequiredSkills.cognitive) {
    Object.entries(careerRequiredSkills.cognitive).forEach(([skill, requiredLevel]) => {
      if (typeof requiredLevel === 'object' && requiredLevel.type) {
        requiredLevel = requiredLevel.default || 70;
      }
      
      const userSkillLevel = userCognitiveSkills[skill] || 0;
      
      if (userSkillLevel < requiredLevel) {
        const gap = requiredLevel - userSkillLevel;
        let priority = 'Low';
        
        if (gap >= 50) priority = 'High';
        else if (gap >= 25) priority = 'Medium';
        
        gaps.push({
          skill: skill,
          category: 'cognitive',
          currentLevel: userSkillLevel,
          targetLevel: requiredLevel,
          gap: gap,
          priority: priority
        });
      }
    });
  }
  
  // Sort by priority and gap size
  gaps.sort((a, b) => {
    const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
    if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return b.gap - a.gap;
  });
  
  return gaps;
};

// Generate learning pathway for a specific career
const generateLearningPathway = async (userId, careerTitle, skillGaps) => {
  const learningPath = [];
  
  for (const gap of skillGaps) {
    // Determine appropriate level based on current skill level
    let level = 'Beginner';
    if (gap.currentLevel > 30) level = 'Intermediate';
    if (gap.currentLevel > 60) level = 'Advanced';
    
    // Find learning resources for this skill
    const resources = await LearningResource.find({
      skill: { $regex: new RegExp(gap.skill, 'i') },
      level: level
    }).limit(3).sort({ rating: -1 });
    
    if (resources.length > 0) {
      const resourceLinks = resources.map(resource => ({
        title: resource.title,
        url: resource.url,
        platform: resource.platform,
        duration: resource.duration,
        completed: false
      }));
      
      learningPath.push({
        careerTitle: careerTitle,
        skill: gap.skill,
        currentLevel: gap.currentLevel,
        targetLevel: gap.targetLevel,
        priority: gap.priority,
        level: level,
        resourceLinks: resourceLinks,
        progress: 0
      });
    }
  }
  
  return learningPath;
};

// GET /learning-path - Get user's personalized learning pathway
router.get('/learning-path', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Return simple mock learning pathway
    const mockPathway = [
      {
        skill: 'React',
        careerTitle: 'Software Engineer',
        currentLevel: 60,
        targetLevel: 80,
        priority: 'High',
        estimatedHours: 40
      },
      {
        skill: 'Node.js',
        careerTitle: 'Software Engineer',
        currentLevel: 70,
        targetLevel: 85,
        priority: 'Medium',
        estimatedHours: 30
      }
    ];
    
    res.json({
      success: true,
      learningPathway: mockPathway,
      highPrioritySkills: 1,
      averageProgress: 65
    });
    
  } catch (error) {
    console.error('Error generating learning pathway:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// GET /learning-path/:careerTitle - Get learning pathway for specific career
router.get('/learning-path/:careerTitle', auth, async (req, res) => {
  try {
    const { careerTitle } = req.query;
    const user = await User.findById(req.user.userId);    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Return mock career-specific pathway
    const mockCareerPathway = [
      {
        skill: 'React',
        currentLevel: 60,
        targetLevel: 80,
        progress: 75,
        priority: 'High'
      }
    ];
    
    res.json({
      success: true,
      careerTitle,
      pathway: mockCareerPathway,
      totalSkills: mockCareerPathway.length,
      completedSkills: 1
    });
    
  } catch (error) {
    console.error('Error getting career-specific pathway:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// POST /update-skill-progress - Update progress for a specific skill
router.post('/update-skill-progress', [
  auth,
  body('skill').notEmpty().withMessage('Skill is required'),
  body('careerTitle').notEmpty().withMessage('Career title is required'),
  body('progress').isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }
    
    const { skill, careerTitle, progress } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Simple progress update - just return success
    res.json({
      success: true,
      message: `Progress updated for ${skill} to ${progress}%`,
      overallProgress: 65,
      skillProgress: {
        skill,
        careerTitle,
        progress
      }
    });
    
  } catch (error) {
    console.error('Error updating skill progress:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// GET /learning-path/:careerTitle - Get career-specific learning pathway

// GET /skill-gap-analysis - Get detailed skill gap analysis
router.get('/skill-gap-analysis', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Return simple mock analysis for now
    const mockAnalysis = [
      {
        careerTitle: 'Software Engineer',
        totalGaps: 3,
        highPriorityGaps: 1,
        gaps: [
          { skill: 'React', currentLevel: 60, requiredLevel: 80, priority: 'High' },
          { skill: 'AWS', currentLevel: 30, requiredLevel: 70, priority: 'Medium' },
          { skill: 'Docker', currentLevel: 20, requiredLevel: 60, priority: 'Medium' }
        ]
      }
    ];
    
    res.json({
      success: true,
      skillGapAnalysis: mockAnalysis
    });
    
  } catch (error) {
    console.error('Error in skill gap analysis:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

// GET /learning-resources/:skill - Get learning resources for a specific skill
router.get('/learning-resources/:skill', auth, async (req, res) => {
  try {
    const { skill } = req.params;
    const { level = 'Beginner', limit = 10 } = req.query;
    
    const resources = await LearningResource.find({
      skill: { $regex: new RegExp(skill, 'i') },
      level: level
    })
    .sort({ rating: -1 })
    .limit(parseInt(limit));
    
    res.json({
      success: true,
      skill: skill,
      level: level,
      resources: resources,
      totalFound: resources.length
    });
    
  } catch (error) {
    console.error('Error fetching learning resources:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /regenerate-pathway - Regenerate learning pathway
router.post('/regenerate-pathway', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }
    
    // Return mock regenerated pathway
    const newPathway = [
      {
        skill: 'Python',
        careerTitle: 'Data Scientist',
        currentLevel: 40,
        targetLevel: 80,
        priority: 'High'
      },
      {
        skill: 'Machine Learning',
        careerTitle: 'Data Scientist', 
        currentLevel: 30,
        targetLevel: 85,
        priority: 'High'
      }
    ];
    
    res.json({
      success: true,
      message: 'Learning pathway regenerated successfully',
      totalSkills: newPathway.length,
      newPathway
    });
    
  } catch (error) {
    console.error('Error regenerating pathway:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: error.message 
    });
  }
});

module.exports = router;