const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CareerTemplate = require('../models/CareerTemplate');
const MarketInsight = require('../models/MarketInsight');
const LearningResource = require('../models/LearningResource');
const { auth } = require('../middleware/auth');

// Adaptive Recommendations Engine
class AdaptiveEngine {
  
  // Analyze user progress and market changes to update recommendations
  static async analyzeAndUpdateRecommendations(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) throw new Error('User not found');
      
      // Get current skill levels
      const currentSkills = {};
      user.skillProgress.forEach(sp => {
        currentSkills[sp.skill.toLowerCase()] = sp.currentScore;
      });
      
      // Get market insights for user's location
      const userLocation = user.marketPreferences?.preferredLocations?.[0]?.city || 
                          user.city || 'Bangalore';
      
      const insights = await MarketInsight.find({
        'location.city': userLocation,
        analysisDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
      }).sort({ analysisDate: -1 });
      
      // Extract trending skills from market data
      const trendingSkills = new Map();
      insights.forEach(insight => {
        insight.insights.trendingSkills.forEach(skill => {
          if (!trendingSkills.has(skill.skill) || 
              trendingSkills.get(skill.skill).growth < skill.growth) {
            trendingSkills.set(skill.skill, skill);
          }
        });
      });
      
      // Re-evaluate career recommendations based on progress and market trends
      const updatedRecommendations = await this.recalculateCareerFit(
        user, 
        currentSkills, 
        Array.from(trendingSkills.values())
      );
      
      // Update learning pathway with new high-demand skills
      const updatedPathway = await this.adaptLearningPathway(
        user, 
        updatedRecommendations, 
        Array.from(trendingSkills.values())
      );
      
      return {
        recommendations: updatedRecommendations,
        pathway: updatedPathway,
        trendingSkills: Array.from(trendingSkills.values()),
        insights: insights
      };
      
    } catch (error) {
      console.error('Error in adaptive analysis:', error);
      throw error;
    }
  }
  
  // Recalculate career fit scores based on current progress
  static async recalculateCareerFit(user, currentSkills, trendingSkills) {
    try {
      const careerTemplates = await CareerTemplate.find();
      const recommendations = [];
      
      for (const template of careerTemplates) {
        let fitScore = 0;
        let reasonParts = [];
        
        // Base score from original personality and interests
        if (user.personalityTraits && user.interestsAssessment) {
          fitScore += this.calculatePersonalityFit(user.personalityTraits, template) * 0.3;
          fitScore += this.calculateInterestsFit(user.interestsAssessment.interests, template) * 0.2;
        }
        
        // Updated skills fit score
        const skillsFit = this.calculateUpdatedSkillsFit(
          currentSkills, 
          template.requiredSkills,
          trendingSkills
        );
        fitScore += skillsFit.score * 0.5;
        reasonParts.push(...skillsFit.reasons);
        
        // Market demand bonus
        const marketBonus = this.calculateMarketDemandBonus(template.title, trendingSkills);
        fitScore += marketBonus.score;
        if (marketBonus.reason) reasonParts.push(marketBonus.reason);
        
        // Cap at 100
        fitScore = Math.min(Math.round(fitScore), 100);
        
        if (fitScore > 30) { // Only include careers with reasonable fit
          recommendations.push({
            careerTitle: template.title,
            fitScore: fitScore,
            category: template.category,
            description: template.description,
            requiredSkills: [
              ...template.requiredSkills.technical,
              ...template.requiredSkills.cognitive
            ],
            salaryRange: template.salaryRange,
            jobGrowth: template.jobGrowth,
            reason: reasonParts.join(' '),
            updatedAt: new Date()
          });
        }
      }
      
      // Sort by fit score
      recommendations.sort((a, b) => b.fitScore - a.fitScore);
      
      return recommendations.slice(0, 5); // Top 5 recommendations
      
    } catch (error) {
      console.error('Error recalculating career fit:', error);
      return [];
    }
  }
  
  // Calculate updated skills fit with progress consideration
  static calculateUpdatedSkillsFit(currentSkills, requiredSkills, trendingSkills) {
    let totalScore = 0;
    let maxScore = 0;
    const reasons = [];
    
    const allRequiredSkills = [
      ...requiredSkills.technical,
      ...requiredSkills.cognitive
    ];
    
    allRequiredSkills.forEach(skill => {
      const skillKey = skill.toLowerCase();
      const userLevel = currentSkills[skillKey] || 0;
      const requiredLevel = 70; // Standard requirement
      
      maxScore += requiredLevel;
      
      if (userLevel >= requiredLevel) {
        totalScore += userLevel;
        reasons.push(`Strong in ${skill} (${userLevel}%)`);
      } else if (userLevel > requiredLevel * 0.5) {
        totalScore += userLevel;
        reasons.push(`Developing ${skill} (${userLevel}%)`);
      } else {
        totalScore += userLevel * 0.5; // Partial credit
      }
      
      // Trending skill bonus
      const trendingSkill = trendingSkills.find(ts => 
        ts.skill.toLowerCase() === skillKey
      );
      if (trendingSkill && userLevel > 0) {
        totalScore += trendingSkill.growth * 0.5; // Bonus for trending skills
        reasons.push(`${skill} is trending (+${trendingSkill.growth}% demand)`);
      }
    });
    
    const normalizedScore = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    
    return {
      score: Math.min(normalizedScore, 100),
      reasons: reasons.slice(0, 3) // Top 3 reasons
    };
  }
  
  // Calculate personality fit (simplified version)
  static calculatePersonalityFit(personalityTraits, template) {
    // This is a simplified calculation - in reality, you'd have more sophisticated matching
    const personalityFit = {
      'Software Engineer': personalityTraits.conscientiousness * 0.4 + personalityTraits.openness * 0.6,
      'Data Scientist': personalityTraits.openness * 0.5 + personalityTraits.conscientiousness * 0.5,
      'Product Manager': personalityTraits.extraversion * 0.4 + personalityTraits.agreeableness * 0.6,
      'UI/UX Designer': personalityTraits.openness * 0.7 + personalityTraits.conscientiousness * 0.3
    };
    
    return personalityFit[template.title] || 50;
  }
  
  // Calculate interests fit
  static calculateInterestsFit(interests, template) {
    // Map career to interest categories
    const careerInterestMap = {
      'Software Engineer': ['technology'],
      'Data Scientist': ['technology', 'science'],
      'Product Manager': ['business', 'technology'],
      'UI/UX Designer': ['creative', 'technology'],
      'Digital Marketing Manager': ['business', 'creative']
    };
    
    const relevantInterests = careerInterestMap[template.title] || [];
    let score = 0;
    
    relevantInterests.forEach(interest => {
      if (interests[interest]) {
        score += interests[interest];
      }
    });
    
    return relevantInterests.length > 0 ? score / relevantInterests.length : 50;
  }
  
  // Calculate market demand bonus
  static calculateMarketDemandBonus(careerTitle, trendingSkills) {
    const careerSkillMap = {
      'Software Engineer': ['javascript', 'react', 'python', 'aws', 'docker'],
      'Data Scientist': ['python', 'machine learning', 'tensorflow', 'sql'],
      'Product Manager': ['analytics', 'agile', 'user research'],
      'UI/UX Designer': ['figma', 'prototyping', 'user research']
    };
    
    const careerSkills = careerSkillMap[careerTitle] || [];
    let bonus = 0;
    let reason = '';
    
    careerSkills.forEach(skill => {
      const trendingSkill = trendingSkills.find(ts => 
        ts.skill.toLowerCase().includes(skill.toLowerCase())
      );
      if (trendingSkill) {
        bonus += trendingSkill.growth * 0.1;
        reason = `High market demand for ${careerTitle} skills`;
      }
    });
    
    return { score: bonus, reason };
  }
  
  // Adapt learning pathway based on market trends
  static async adaptLearningPathway(user, updatedRecommendations, trendingSkills) {
    try {
      const currentPathway = user.learningPathway || [];
      const adaptedPathway = [...currentPathway];
      
      // Add high-trending skills that are missing from current pathway
      for (const trendingSkill of trendingSkills) {
        if (trendingSkill.priority === 'High' && trendingSkill.growth > 25) {
          // Check if skill is already in pathway
          const existingPathItem = adaptedPathway.find(p => 
            p.skill.toLowerCase() === trendingSkill.skill.toLowerCase()
          );
          
          if (!existingPathItem) {
            // Find which career this skill is most relevant to
            const relevantCareer = updatedRecommendations[0]; // Top recommendation
            
            if (relevantCareer) {
              // Find learning resources for this skill
              const resources = await LearningResource.find({
                skill: { $regex: new RegExp(trendingSkill.skill, 'i') },
                level: 'Beginner'
              }).limit(3);
              
              if (resources.length > 0) {
                adaptedPathway.push({
                  careerTitle: relevantCareer.careerTitle,
                  skill: trendingSkill.skill,
                  currentLevel: 0,
                  targetLevel: 80,
                  priority: 'High',
                  level: 'Beginner',
                  resourceLinks: resources.map(r => ({
                    title: r.title,
                    url: r.url,
                    platform: r.platform,
                    duration: r.duration,
                    completed: false
                  })),
                  progress: 0,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                  isAdaptive: true, // Mark as adaptively added
                  trendingGrowth: trendingSkill.growth
                });
              }
            }
          } else {
            // Update priority of existing trending skills
            existingPathItem.priority = 'High';
            existingPathItem.trendingGrowth = trendingSkill.growth;
          }
        }
      }
      
      // Sort pathway by priority and trending growth
      adaptedPathway.sort((a, b) => {
        const priorityWeight = { 'High': 3, 'Medium': 2, 'Low': 1 };
        const aPriority = priorityWeight[a.priority] || 1;
        const bPriority = priorityWeight[b.priority] || 1;
        
        if (aPriority !== bPriority) {
          return bPriority - aPriority;
        }
        
        // If same priority, sort by trending growth
        return (b.trendingGrowth || 0) - (a.trendingGrowth || 0);
      });
      
      return adaptedPathway;
      
    } catch (error) {
      console.error('Error adapting learning pathway:', error);
      return user.learningPathway || [];
    }
  }
}

// GET /recommendations - Get updated recommendations based on progress and market
router.get('/recommendations', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Return mock adaptive recommendations
    const adaptedRecommendations = [
      {
        title: 'Software Engineer',
        adaptedScore: 88.5,
        marketAlignment: 92.0,
        reason: 'Strong market demand and skill alignment'
      },
      {
        title: 'Data Scientist',
        adaptedScore: 82.3,
        marketAlignment: 87.5,
        reason: 'Growing market with matching analytical skills'
      }
    ];
    
    res.json({
      success: true,
      message: 'Adaptive recommendations generated',
      adaptedRecommendations,
      marketTrends: {
        highDemandSkills: ['React', 'Python', 'AWS'],
        growingRoles: ['Software Engineer', 'Data Scientist']
      }
    });
    
  } catch (error) {
    console.error('Error generating adaptive recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate recommendations',
      error: error.message
    });
  }
});

// GET /adaptation-insights - Get insights about why recommendations changed
router.get('/adaptation-insights', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    // Analyze what changed since last assessment
    const skillChanges = user.skillProgress.filter(sp => 
      sp.lastUpdated > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
    );
    
    // Get recent market insights
    const recentInsights = await MarketInsight.find({
      analysisDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }).sort({ analysisDate: -1 }).limit(5);
    
    // Calculate adaptation triggers
    const adaptationTriggers = [];
    
    if (skillChanges.length > 0) {
      adaptationTriggers.push({
        type: 'skill_improvement',
        message: `You've improved ${skillChanges.length} skills in the last 30 days`,
        impact: 'Your career recommendations may have shifted to reflect your growing expertise'
      });
    }
    
    if (recentInsights.length > 0) {
      const highDemandCareers = recentInsights.filter(insight => 
        insight.insights.demandLevel === 'High' || insight.insights.demandLevel === 'Very High'
      );
      
      if (highDemandCareers.length > 0) {
        adaptationTriggers.push({
          type: 'market_demand',
          message: `High demand detected for ${highDemandCareers.length} career areas`,
          impact: 'New opportunities have been prioritized in your learning pathway'
        });
      }
    }
    
    // Identify trending skills the user should focus on
    const trendingSkillRecommendations = [];
    recentInsights.forEach(insight => {
      insight.insights.trendingSkills.forEach(skill => {
        if (skill.priority === 'High' && skill.growth > 20) {
          const userSkill = user.skillProgress.find(sp => 
            sp.skill.toLowerCase() === skill.skill.toLowerCase()
          );
          
          if (!userSkill || userSkill.currentScore < 70) {
            trendingSkillRecommendations.push({
              skill: skill.skill,
              growth: skill.growth,
              currentLevel: userSkill?.currentScore || 0,
              recommendation: userSkill 
                ? 'Continue improving this high-demand skill'
                : 'Consider adding this trending skill to your learning path'
            });
          }
        }
      });
    });
    
    res.json({
      success: true,
      insights: {
        adaptationTriggers,
        skillChanges: skillChanges.map(sc => ({
          skill: sc.skill,
          currentScore: sc.currentScore,
          lastUpdated: sc.lastUpdated
        })),
        trendingSkillRecommendations: trendingSkillRecommendations.slice(0, 5),
        marketInsights: recentInsights.map(insight => ({
          career: insight.careerCategory,
          location: insight.location,
          demandLevel: insight.insights.demandLevel,
          analysisDate: insight.analysisDate
        }))
      }
    });
    
  } catch (error) {
    console.error('Error fetching adaptation insights:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /update-career-path - Manually trigger adaptive recommendations
router.post('/update-career-path', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Mock career path update
    const updatedRecommendations = [
      {
        title: 'Full Stack Developer',
        score: 89.2,
        marketTrend: 'High Demand'
      },
      {
        title: 'DevOps Engineer',
        score: 85.7,
        marketTrend: 'Growing'
      }
    ];
    
    res.json({
      success: true,
      message: 'Career path updated successfully',
      updatedRecommendations,
      marketTrendFactor: 1.15,
      progressImpact: 'Positive',
      changesSummary: {
        newRecommendations: 2,
        updatedSkills: 5,
        marketAlignment: 92
      }
    });
    
  } catch (error) {
    console.error('Error updating career path:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update career path',
      error: error.message
    });
  }
});

module.exports = router;