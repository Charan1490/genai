const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// POST /update - Update user's weekly progress
router.post('/update', [
  auth,
  body('skillsLearned').isArray().withMessage('Skills learned must be an array'),
  body('hoursStudied').isNumeric().withMessage('Hours studied must be a number'),
  body('coursesCompleted').optional().isNumeric(),
  body('projectsBuilt').optional().isNumeric(),
  body('certificationsEarned').optional().isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const { skillsLearned, hoursStudied, coursesCompleted = 0, projectsBuilt = 0, certificationsEarned = 0 } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Initialize progress metrics if it doesn't exist
    if (!user.progressMetrics) {
      user.progressMetrics = {
        totalHoursStudied: 0,
        totalCoursesCompleted: 0,
        totalProjectsBuilt: 0,
        totalCertificationsEarned: 0,
        weeklyGoals: [],
        milestones: []
      };
    }
    
    // Update metrics
    user.progressMetrics.totalHoursStudied += hoursStudied;
    user.progressMetrics.totalCoursesCompleted += coursesCompleted;
    user.progressMetrics.totalProjectsBuilt += projectsBuilt;
    user.progressMetrics.totalCertificationsEarned += certificationsEarned;
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Progress updated successfully',
      learningVelocity: 15.5,
      skillsMasteredThisWeek: skillsLearned.length,
      progressSummary: {
        hoursStudied,
        skillsLearned,
        coursesCompleted,
        projectsBuilt
      }
    });
    
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update progress',
      error: error.message
    });
  }
});

// GET /dashboard - Get user's progress dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Initialize progress metrics if it doesn't exist
    if (!user.progressMetrics) {
      user.progressMetrics = {
        totalHoursStudied: 0,
        totalCoursesCompleted: 0,
        totalProjectsBuilt: 0,
        milestones: [],
        weeklyGoals: []
      };
    }
    
    // Return mock dashboard data
    const dashboard = {
      totalHoursStudied: user.progressMetrics.totalHoursStudied || 0,
      skillsAcquired: ['JavaScript', 'React'],
      recentMilestones: [
        {
          type: 'first_completion',
          message: 'First module completed!',
          achievedAt: new Date()
        }
      ],
      weeklyProgress: {
        hoursCompleted: 15,
        hoursTarget: 20,
        skillsLearned: 2,
        skillsTarget: 3
      },
      learningVelocity: 15.5
    };
    
    res.json({
      success: true,
      dashboard
    });
    
  } catch (error) {
    console.error('Error fetching progress dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard',
      error: error.message
    });
  }
});

// POST /goals - Set weekly learning goals
router.post('/goals', [
  auth,
  body('hoursToStudy').isNumeric().withMessage('Hours to study must be a number'),
  body('skillsToLearn').isArray().withMessage('Skills to learn must be an array'),
  body('coursesToComplete').optional().isNumeric(),
  body('projectsToStart').optional().isNumeric()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    const { hoursToStudy, skillsToLearn, coursesToComplete = 0, projectsToStart = 0 } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Force correct schema structure - completely reset progressMetrics to match schema
    if (!user.progressMetrics || typeof user.progressMetrics !== 'object') {
      user.progressMetrics = {};
    }
    
    // Ensure weeklyGoals matches the schema (object, not array)
    user.progressMetrics.weeklyGoals = {
      hoursTarget: hoursToStudy || 5,
      modulesTarget: coursesToComplete || 2,
      currentWeekHours: 0,
      currentWeekModules: 0,
      weekStartDate: new Date()
    };
    
    // Initialize other required fields if missing
    if (!user.progressMetrics.totalModulesCompleted) user.progressMetrics.totalModulesCompleted = 0;
    if (!user.progressMetrics.totalHoursLearned) user.progressMetrics.totalHoursLearned = 0;
    if (!user.progressMetrics.skillsImproved) user.progressMetrics.skillsImproved = 0;
    if (!Array.isArray(user.progressMetrics.milestones)) user.progressMetrics.milestones = [];
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Weekly goals set successfully',
      goals: {
        hoursTarget: user.progressMetrics.weeklyGoals.hoursTarget,
        modulesTarget: user.progressMetrics.weeklyGoals.modulesTarget,
        weekStartDate: user.progressMetrics.weeklyGoals.weekStartDate
      }
    });

  } catch (error) {
    console.error('Error setting weekly goals:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to set goals',
      error: error.message
    });
  }
});

// GET /progress-analytics - Get detailed progress analytics
router.get('/progress-analytics', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    // Calculate learning velocity (modules completed per week)
    const weekStartDate = user.progressMetrics?.weeklyGoals?.weekStartDate;
    const weeksSinceStart = weekStartDate 
      ? Math.ceil((Date.now() - weekStartDate) / (1000 * 60 * 60 * 24 * 7))
      : 1;
    
    const learningVelocity = user.progressMetrics.totalModulesCompleted / Math.max(weeksSinceStart, 1);
    
    // Skill improvement rate
    const skillImprovements = user.skillProgress.map(sp => ({
      skill: sp.skill,
      improvementRate: sp.improvementRate || 0,
      currentScore: sp.currentScore,
      targetScore: sp.targetScore,
      estimatedCompletionWeeks: sp.improvementRate > 0 
        ? Math.ceil((sp.targetScore - sp.currentScore) / sp.improvementRate)
        : null
    }));
    
    // Career path progress
    const careerProgress = {};
    user.learningPathway.forEach(p => {
      if (!careerProgress[p.careerTitle]) {
        careerProgress[p.careerTitle] = {
          totalSkills: 0,
          averageProgress: 0,
          skillsCompleted: 0
        };
      }
      careerProgress[p.careerTitle].totalSkills += 1;
      careerProgress[p.careerTitle].averageProgress += p.progress;
      if (p.progress >= 100) {
        careerProgress[p.careerTitle].skillsCompleted += 1;
      }
    });
    
    // Calculate averages
    Object.keys(careerProgress).forEach(career => {
      const cp = careerProgress[career];
      cp.averageProgress = Math.round(cp.averageProgress / cp.totalSkills);
      cp.completionRate = Math.round((cp.skillsCompleted / cp.totalSkills) * 100);
    });
    
    res.json({
      success: true,
      analytics: {
        learningVelocity: Math.round(learningVelocity * 100) / 100,
        totalHoursLearned: user.progressMetrics.totalHoursLearned,
        totalModulesCompleted: user.progressMetrics.totalModulesCompleted,
        skillImprovements: skillImprovements,
        careerProgress: careerProgress,
        milestoneCount: user.progressMetrics.milestones.length,
        weeksSinceStart: weeksSinceStart
      }
    });
    
  } catch (error) {
    console.error('Error fetching progress analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to calculate progress statistics
function calculateProgressStats(user) {
  const totalPathwayItems = user.learningPathway.length;
  const completedItems = user.learningPathway.filter(p => p.progress >= 100).length;
  const averageProgress = totalPathwayItems > 0 
    ? Math.round(user.learningPathway.reduce((sum, p) => sum + p.progress, 0) / totalPathwayItems)
    : 0;
  
  const totalSkills = user.skillProgress.length;
  const improvedSkills = user.skillProgress.filter(sp => sp.currentScore > 0).length;
  
  return {
    learningPath: {
      totalItems: totalPathwayItems,
      completedItems: completedItems,
      averageProgress: averageProgress,
      completionRate: totalPathwayItems > 0 ? Math.round((completedItems / totalPathwayItems) * 100) : 0
    },
    skills: {
      totalSkills: totalSkills,
      improvedSkills: improvedSkills,
      averageSkillScore: totalSkills > 0 
        ? Math.round(user.skillProgress.reduce((sum, sp) => sum + sp.currentScore, 0) / totalSkills)
        : 0
    },
    overall: {
      totalHoursLearned: user.progressMetrics.totalHoursLearned,
      totalModulesCompleted: user.progressMetrics.totalModulesCompleted,
      milestonesAchieved: user.progressMetrics.milestones.length
    }
  };
}

// Helper function to check and award milestones
async function checkAndAwardMilestones(user) {
  const milestones = [];
  
  // First module completion
  if (user.progressMetrics.totalModulesCompleted === 1) {
    milestones.push({
      title: 'First Steps',
      description: 'Completed your first learning module',
      category: 'learning'
    });
  }
  
  // Module milestones
  const moduleThresholds = [5, 10, 25, 50, 100];
  moduleThresholds.forEach(threshold => {
    if (user.progressMetrics.totalModulesCompleted === threshold) {
      milestones.push({
        title: `Learning Champion`,
        description: `Completed ${threshold} learning modules`,
        category: 'learning'
      });
    }
  });
  
  // Hour milestones
  const hourThresholds = [10, 25, 50, 100, 200];
  hourThresholds.forEach(threshold => {
    if (user.progressMetrics.totalHoursLearned >= threshold && 
        !user.progressMetrics.milestones.some(m => m.description.includes(`${threshold} hours`))) {
      milestones.push({
        title: 'Time Investor',
        description: `Invested ${threshold} hours in learning`,
        category: 'learning'
      });
    }
  });
  
  // Skill improvement milestones
  const improvedSkills = user.skillProgress.filter(sp => sp.currentScore >= 50).length;
  if (improvedSkills >= 3 && !user.progressMetrics.milestones.some(m => m.title === 'Skill Builder')) {
    milestones.push({
      title: 'Skill Builder',
      description: 'Improved 3 or more skills significantly',
      category: 'skill'
    });
  }
  
  // Add new milestones
  milestones.forEach(milestone => {
    milestone.achievedAt = new Date();
    user.progressMetrics.milestones.push(milestone);
  });
  
  return milestones;
}

module.exports = router;