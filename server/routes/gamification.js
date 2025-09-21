const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const GamificationService = require('../services/GamificationService');
const { UserGamification, Achievement, defaultAchievements } = require('../models/Gamification');
const UserProgress = require('../models/UserProgress');
const { ActivityFeed } = require('../models/Social');

// GET /progress - Get user's gamification progress
router.get('/progress', auth, async (req, res) => {
  try {
    let userProgress = await UserProgress.findOne({ userId: req.user.userId });
    
    if (!userProgress) {
      // Create initial progress for new user
      userProgress = new UserProgress({
        userId: req.user.userId,
        totalPoints: 0,
        currentLevel: 1,
        levelName: 'Beginner Explorer',
        pointsToNextLevel: 100
      });
      await userProgress.save();
    }

    res.json({
      success: true,
      data: userProgress
    });
  } catch (error) {
    console.error('Error getting user progress:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user progress'
    });
  }
});

// POST /award-points - Award points for activities
router.post('/award-points', auth, async (req, res) => {
  try {
    const { actionType, points, description } = req.body;
    
    if (!points || !actionType || points <= 0 || points > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Valid points (1-1000) and activity type are required'
      });
    }

    let userProgress = await UserProgress.findOne({ userId: req.user.userId });
    
    if (!userProgress) {
      userProgress = new UserProgress({
        userId: req.user.userId,
        totalPoints: 0,
        currentLevel: 1
      });
    }

    const previousLevel = userProgress.currentLevel;
    userProgress.totalPoints += points;
    
    // Calculate new level
    const newLevel = Math.floor(userProgress.totalPoints / 100) + 1;
    const leveledUp = newLevel > previousLevel;
    
    if (leveledUp) {
      userProgress.currentLevel = newLevel;
      userProgress.levelName = `Level ${newLevel} Explorer`;
    }
    
    // Update points to next level
    userProgress.pointsToNextLevel = (newLevel * 100) - userProgress.totalPoints;

    // Add to activity history
    userProgress.pointsHistory.push({
      action: actionType,
      points: points,
      description: description || `Earned ${points} points for ${actionType}`,
      earnedAt: new Date()
    });

    await userProgress.save();

    res.json({
      success: true,
      data: {
        pointsAwarded: points,
        newTotal: userProgress.totalPoints,
        leveledUp,
        currentLevel: userProgress.currentLevel
      }
    });
  } catch (error) {
    console.error('Error awarding points:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to award points'
    });
  }
});

// POST /award-badge - Award achievement badge
router.post('/award-badge', auth, async (req, res) => {
  try {
    const { achievementId, name, description, icon, category } = req.body;
    
    let userProgress = await UserProgress.findOne({ userId: req.user.userId });
    
    if (!userProgress) {
      userProgress = new UserProgress({ userId: req.user.userId });
    }

    // Check if badge already exists
    const existingBadge = userProgress.badges.find(b => b.badgeId === achievementId);
    if (existingBadge) {
      return res.status(400).json({
        success: false,
        message: 'Badge already earned'
      });
    }

    // Add new badge
    userProgress.badges.push({
      badgeId: achievementId,
      name,
      description,
      iconUrl: icon,
      category: category ? category.toLowerCase() : 'milestone',
      earnedAt: new Date()
    });

    await userProgress.save();

    res.json({
      success: true,
      data: {
        badge: {
          id: achievementId,
          name,
          description,
          icon
        }
      }
    });
  } catch (error) {
    console.error('Error awarding badge:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to award badge',
      error: error.message
    });
  }
});

// GET /dashboard - Get user's gamification dashboard
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userGamification = await GamificationService.getUserGamification(req.user.userId);
    
    // Get recent activities
    const recentActivities = await ActivityFeed.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'firstName lastName');

    // Get weekly leaderboard position
    const weeklyLeaderboard = await GamificationService.getLeaderboard('weekly');
    const userWeeklyRank = weeklyLeaderboard.rankings.findIndex(r => 
      r.userId.toString() === req.user.userId.toString()) + 1;

    // Calculate progress to next level
    const nextLevel = userGamification.currentLevel + 1;
    const currentLevelPoints = userGamification.totalPoints;
    const nextLevelMinPoints = nextLevel <= 10 ? 
      require('../models/Gamification').levelConfig[nextLevel]?.minPoints : null;
    
    let progressToNextLevel = 0;
    if (nextLevelMinPoints) {
      const currentLevelMinPoints = require('../models/Gamification').levelConfig[userGamification.currentLevel].minPoints;
      const levelRange = nextLevelMinPoints - currentLevelMinPoints;
      const currentProgress = currentLevelPoints - currentLevelMinPoints;
      progressToNextLevel = Math.round((currentProgress / levelRange) * 100);
    }

    res.json({
      success: true,
      data: {
        gamification: userGamification,
        progressToNextLevel,
        weeklyRank: userWeeklyRank || null,
        recentActivities: recentActivities.map(activity => ({
          type: activity.type,
          title: activity.title,
          description: activity.description,
          createdAt: activity.createdAt,
          relatedData: activity.relatedData
        })),
        weeklyStats: {
          pointsEarned: userGamification.weeklyProgress.pointsEarned,
          activitiesCompleted: userGamification.weeklyProgress.activitiesCompleted,
          skillsLearned: userGamification.weeklyProgress.skillsLearned
        }
      }
    });
  } catch (error) {
    console.error('Error getting gamification dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
});

// GET /achievements - Get all achievements and user's progress
router.get('/achievements', auth, async (req, res) => {
  try {
    const userProgress = await UserProgress.findOne({ userId: req.user.userId });
    
    // Default achievements list
    const defaultAchievements = [
      {
        id: 'first_assessment',
        name: 'First Steps',
        description: 'Complete your first assessment',
        icon: '🎯',
        category: 'Assessment',
        pointsReward: 50
      },
      {
        id: 'profile_complete',
        name: 'Profile Master',
        description: 'Complete your profile 100%',
        icon: '👤',
        category: 'Profile',
        pointsReward: 75
      },
      {
        id: 'first_level',
        name: 'Level Up!',
        description: 'Reach level 2',
        icon: '⭐',
        category: 'Progress',
        pointsReward: 100
      },
      {
        id: 'social_butterfly',
        name: 'Social Butterfly',
        description: 'Make your first connection',
        icon: '🦋',
        category: 'Social',
        pointsReward: 50
      },
      {
        id: 'knowledge_seeker',
        name: 'Knowledge Seeker',
        description: 'Complete a learning module',
        icon: '📚',
        category: 'Learning',
        pointsReward: 75
      }
    ];

    const unlockedIds = userProgress ? userProgress.badges.map(b => b.badgeId) : [];

    const achievements = defaultAchievements.map(achievement => ({
      ...achievement,
      isUnlocked: unlockedIds.includes(achievement.id),
      unlockedAt: unlockedIds.includes(achievement.id) ? 
        userProgress.badges.find(b => b.badgeId === achievement.id).earnedAt : null
    }));

    res.json({
      success: true,
      data: achievements
    });
  } catch (error) {
    console.error('Error getting achievements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get achievements',
      error: error.message
    });
  }
});

// GET /leaderboard - Get leaderboard data
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const { period = 'weekly' } = req.query;
    const { limit = 50 } = req.query;
    
    // Get top users by total points
    const topUsers = await UserProgress.find({})
      .populate('userId', 'firstName lastName')
      .sort({ totalPoints: -1 })
      .limit(parseInt(limit));

    // Calculate weekly points based on recent activity
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const leaderboardData = topUsers.map((user, index) => {
      // Calculate weekly points from activity history
      let weeklyPoints = 0;
      if (user.pointsHistory && user.pointsHistory.length > 0) {
        weeklyPoints = user.pointsHistory
          .filter(activity => activity.earnedAt >= oneWeekAgo)
          .reduce((sum, activity) => sum + activity.points, 0);
      }

      const userData = user.userId || {};
      return {
        rank: index + 1,
        userId: user.userId ? user.userId._id : user._id,
        name: userData.firstName ? `${userData.firstName} ${userData.lastName}` : userData.username || 'Unknown User',
        username: userData.username || 'user',
        totalPoints: user.totalPoints,
        weeklyPoints: period === 'weekly' ? weeklyPoints : user.totalPoints,
        points: period === 'weekly' ? weeklyPoints : user.totalPoints,
        level: user.currentLevel,
        currentLevel: user.currentLevel,
        levelName: user.levelName,
        badgeCount: user.badges ? user.badges.length : 0
      };
    });

    // Sort by weekly points if period is weekly
    if (period === 'weekly') {
      leaderboardData.sort((a, b) => b.weeklyPoints - a.weeklyPoints);
      // Update ranks after sorting
      leaderboardData.forEach((user, index) => {
        user.rank = index + 1;
      });
    }

    res.json({
      success: true,
      data: {
        rankings: leaderboardData,
        period: period,
        totalUsers: leaderboardData.length
      }
    });
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get leaderboard',
      error: error.message,
      data: {
        rankings: [],
        period: period || 'weekly',
        totalUsers: 0
      }
    });
  }
});

// POST /award-points - Award points for specific activities (used internally)
router.post('/award-points', auth, async (req, res) => {
  try {
    const { points, activity, description } = req.body;
    
    if (!points || !activity) {
      return res.status(400).json({
        success: false,
        message: 'Points and activity are required'
      });
    }

    const result = await GamificationService.awardPoints(
      req.user.userId, 
      points, 
      activity, 
      description
    );

    res.json({
      success: true,
      message: 'Points awarded successfully',
      data: result
    });
  } catch (error) {
    console.error('Error awarding points:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to award points',
      error: error.message
    });
  }
});

// GET /activity-feed - Get user's activity feed
router.get('/activity-feed', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const activities = await ActivityFeed.find({ 
      user: req.user.userId,
      visibility: { $in: ['public', 'connections'] }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('user', 'firstName lastName');

    const totalActivities = await ActivityFeed.countDocuments({ 
      user: req.user.userId,
      visibility: { $in: ['public', 'connections'] }
    });

    res.json({
      success: true,
      data: {
        activities: activities.map(activity => ({
          id: activity._id,
          type: activity.type,
          title: activity.title,
          description: activity.description,
          relatedData: activity.relatedData,
          likesCount: activity.likesCount,
          createdAt: activity.createdAt,
          user: activity.user
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalActivities / limit),
          totalActivities,
          hasMore: skip + activities.length < totalActivities
        }
      }
    });
  } catch (error) {
    console.error('Error getting activity feed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get activity feed',
      error: error.message
    });
  }
});

// GET /levels - Get all level information
router.get('/levels', auth, async (req, res) => {
  try {
    const { levelConfig } = require('../models/Gamification');
    const userGamification = await GamificationService.getUserGamification(req.user.userId);

    const levels = Object.entries(levelConfig).map(([level, config]) => ({
      level: parseInt(level),
      name: config.name,
      minPoints: config.minPoints,
      maxPoints: config.maxPoints,
      isUnlocked: userGamification.currentLevel >= parseInt(level),
      isCurrent: userGamification.currentLevel === parseInt(level)
    }));

    res.json({
      success: true,
      data: {
        levels,
        currentLevel: userGamification.currentLevel,
        currentLevelName: userGamification.levelName,
        totalPoints: userGamification.totalPoints,
        pointsToNextLevel: userGamification.pointsToNextLevel
      }
    });
  } catch (error) {
    console.error('Error getting levels:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get levels',
      error: error.message
    });
  }
});

// GET /stats - Get detailed gamification statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const userGamification = await GamificationService.getUserGamification(req.user.userId);
    
    // Calculate achievement stats by category
    const unlockedAchievements = userGamification.unlockedAchievements;
    const achievementsByCategory = unlockedAchievements.reduce((acc, achievement) => {
      const fullAchievement = defaultAchievements.find(a => a.id === achievement.achievementId);
      if (fullAchievement) {
        const category = fullAchievement.category;
        if (!acc[category]) acc[category] = 0;
        acc[category]++;
      }
      return acc;
    }, {});

    // Calculate points distribution
    const pointsDistribution = userGamification.pointsBreakdown;
    
    // Recent achievements (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentAchievements = unlockedAchievements.filter(a => 
      new Date(a.unlockedAt) >= thirtyDaysAgo
    ).length;

    res.json({
      success: true,
      data: {
        overview: {
          totalPoints: userGamification.totalPoints,
          currentLevel: userGamification.currentLevel,
          levelName: userGamification.levelName,
          totalAchievements: unlockedAchievements.length,
          currentStreak: userGamification.currentStreak,
          longestStreak: userGamification.longestStreak
        },
        pointsDistribution,
        achievementsByCategory,
        streakData: {
          current: userGamification.currentStreak,
          longest: userGamification.longestStreak,
          lastActivity: userGamification.lastActivityDate
        },
        weeklyProgress: userGamification.weeklyProgress,
        recentProgress: {
          achievementsThisMonth: recentAchievements,
          pointsThisWeek: userGamification.weeklyProgress.pointsEarned,
          activitiesThisWeek: userGamification.weeklyProgress.activitiesCompleted
        }
      }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get statistics',
      error: error.message
    });
  }
});

module.exports = router;