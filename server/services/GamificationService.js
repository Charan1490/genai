const UserProgress = require('../models/UserProgress');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { UserGamification, levelConfig } = require('../models/Gamification');

class GamificationService {
  
  // Initialize gamification for a new user
  static async initializeUser(userId) {
    try {
      const existingGamification = await UserGamification.findOne({ userId });
      if (existingGamification) {
        return existingGamification;
      }

      const userGamification = new UserGamification({
        userId,
        totalPoints: 0,
        currentLevel: 1,
        levelName: 'Beginner Explorer',
        pointsToNextLevel: 100,
        weeklyProgress: {
          weekStart: new Date(),
          pointsEarned: 0,
          activitiesCompleted: 0,
          skillsLearned: 0
        }
      });

      await userGamification.save();
      
      // Award first achievement for joining
      await this.awardPoints(userId, 25, 'profile_creation', 'Welcome! Profile created successfully');
      
      return userGamification;
    } catch (error) {
      console.error('Error initializing user gamification:', error);
      throw error;
    }
  }

  // Award points to a user and handle level progression
  static async awardPoints(userId, points, activity, description = '') {
    try {
      let userGamification = await UserGamification.findOne({ userId });
      
      if (!userGamification) {
        userGamification = await this.initializeUser(userId);
      }

      const oldLevel = userGamification.currentLevel;
      const oldPoints = userGamification.totalPoints;

      // Add points
      userGamification.totalPoints += points;
      
      // Update activity breakdown
      const activityMap = {
        'assessment': 'assessments',
        'learning': 'learning', 
        'social': 'social',
        'career': 'career_exploration',
        'milestone': 'milestones'
      };
      
      const category = activityMap[activity] || 'learning';
      userGamification.pointsBreakdown[category] += points;

      // Update weekly progress
      const now = new Date();
      const weekStart = new Date(userGamification.weeklyProgress.weekStart);
      const daysDiff = Math.floor((now - weekStart) / (1000 * 60 * 60 * 24));
      
      if (daysDiff >= 7) {
        // Reset weekly progress
        userGamification.weeklyProgress = {
          weekStart: now,
          pointsEarned: points,
          activitiesCompleted: 1,
          skillsLearned: activity === 'learning' ? 1 : 0
        };
      } else {
        userGamification.weeklyProgress.pointsEarned += points;
        userGamification.weeklyProgress.activitiesCompleted += 1;
        if (activity === 'learning') {
          userGamification.weeklyProgress.skillsLearned += 1;
        }
      }

      // Update streak
      await this.updateStreak(userId, userGamification);

      // Check for level up
      const newLevel = this.calculateLevel(userGamification.totalPoints);
      if (newLevel > oldLevel) {
        userGamification.currentLevel = newLevel;
        userGamification.levelName = levelConfig[newLevel].name;
        
        // Create level up activity
        await this.createActivityFeed(userId, 'level_up', 
          `Level Up! Reached ${userGamification.levelName}`,
          `Congratulations on reaching level ${newLevel}!`,
          { newLevel, points: userGamification.totalPoints }
        );

        // Send level up notification
        await this.sendNotification(userId, 'level_up',
          'Level Up! 🎉',
          `Congratulations! You've reached level ${newLevel}: ${userGamification.levelName}`,
          '/dashboard'
        );
      }

      // Calculate points to next level
      const nextLevelConfig = levelConfig[userGamification.currentLevel + 1];
      if (nextLevelConfig) {
        userGamification.pointsToNextLevel = nextLevelConfig.minPoints - userGamification.totalPoints;
      } else {
        userGamification.pointsToNextLevel = 0; // Max level reached
      }

      userGamification.updatedAt = now;
      await userGamification.save();

      // Check for achievements
      await this.checkAchievements(userId);

      return {
        pointsAwarded: points,
        totalPoints: userGamification.totalPoints,
        levelUp: newLevel > oldLevel,
        newLevel: userGamification.currentLevel,
        levelName: userGamification.levelName,
        pointsToNextLevel: userGamification.pointsToNextLevel
      };

    } catch (error) {
      console.error('Error awarding points:', error);
      throw error;
    }
  }

  // Update user's daily activity streak
  static async updateStreak(userId, userGamification) {
    const now = new Date();
    const lastActivity = userGamification.lastActivityDate;
    
    if (!lastActivity) {
      // First activity
      userGamification.currentStreak = 1;
      userGamification.longestStreak = 1;
    } else {
      const daysDiff = Math.floor((now - lastActivity) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        // Consecutive day
        userGamification.currentStreak += 1;
        if (userGamification.currentStreak > userGamification.longestStreak) {
          userGamification.longestStreak = userGamification.currentStreak;
        }
      } else if (daysDiff > 1) {
        // Streak broken
        userGamification.currentStreak = 1;
      }
      // Same day activity doesn't change streak
    }

    userGamification.lastActivityDate = now;
  }

  // Calculate user level based on total points
  static calculateLevel(totalPoints) {
    for (let level = 10; level >= 1; level--) {
      if (totalPoints >= levelConfig[level].minPoints) {
        return level;
      }
    }
    return 1;
  }

  // Check and award achievements
  static async checkAchievements(userId) {
    try {
      const user = await User.findById(userId);
      const userGamification = await UserGamification.findOne({ userId });
      
      if (!user || !userGamification) return;

      // Get user's current achievements
      const currentAchievements = userGamification.unlockedAchievements.map(a => a.achievementId);

      // Check each achievement
      for (const achievement of defaultAchievements) {
        if (currentAchievements.includes(achievement.id)) continue;

        const isUnlocked = await this.checkAchievementCriteria(userId, achievement, user, userGamification);
        
        if (isUnlocked) {
          await this.awardAchievement(userId, achievement);
        }
      }
    } catch (error) {
      console.error('Error checking achievements:', error);
    }
  }

  // Check if specific achievement criteria is met
  static async checkAchievementCriteria(userId, achievement, user, userGamification) {
    const { requirements } = achievement;
    
    switch (achievement.id) {
      case 'first_assessment':
        return user.assessmentData && (
          user.assessmentData.personality || 
          user.assessmentData.skills || 
          user.assessmentData.interests
        );
        
      case 'assessment_master':
        return user.assessmentData && 
               user.assessmentData.personality && 
               user.assessmentData.skills && 
               user.assessmentData.interests;
               
      case 'first_skill':
        return user.skillProgress && user.skillProgress.length > 0;
        
      case 'skill_master':
        const masteredSkills = user.skillProgress ? 
          user.skillProgress.filter(skill => skill.currentLevel >= 80).length : 0;
        return masteredSkills >= 5;
        
      case 'career_explorer':
        return user.careerRecommendations && user.careerRecommendations.length >= 10;
        
      case 'job_hunter':
        return user.savedJobs && user.savedJobs.length >= 20;
        
      case 'week_warrior':
        return userGamification.currentStreak >= 7;
        
      case 'month_master':
        return userGamification.currentStreak >= 30;
        
      case 'profile_perfectionist':
        return user.profileCompletion >= 100;
        
      case 'points_collector':
        return userGamification.totalPoints >= 1000;
        
      default:
        return false;
    }
  }

  // Award achievement to user
  static async awardAchievement(userId, achievement) {
    try {
      const userGamification = await UserGamification.findOne({ userId });
      
      // Add achievement to user's collection
      userGamification.unlockedAchievements.push({
        achievementId: achievement.id,
        unlockedAt: new Date(),
        points: achievement.points
      });

      await userGamification.save();

      // Award achievement points
      await this.awardPoints(userId, achievement.points, achievement.category, 
        `Achievement unlocked: ${achievement.name}`);

      // Create activity feed entry
      await this.createActivityFeed(userId, 'achievement_unlocked',
        `Achievement Unlocked: ${achievement.name}`,
        achievement.description,
        { achievementId: achievement.id, points: achievement.points }
      );

      // Send notification
      await this.sendNotification(userId, 'achievement_unlocked',
        `Achievement Unlocked! ${achievement.icon}`,
        `Congratulations! You've unlocked "${achievement.name}" and earned ${achievement.points} points!`,
        '/achievements'
      );

      return true;
    } catch (error) {
      console.error('Error awarding achievement:', error);
      return false;
    }
  }

  // Get user's gamification data
  static async getUserGamification(userId) {
    try {
      let userGamification = await UserGamification.findOne({ userId });
      
      if (!userGamification) {
        userGamification = await this.initializeUser(userId);
      }

      return userGamification;
    } catch (error) {
      console.error('Error getting user gamification:', error);
      throw error;
    }
  }

  // Get leaderboard data
  static async getLeaderboard(type = 'weekly', region = null, limit = 50) {
    try {
      let period;
      const now = new Date();
      
      switch (type) {
        case 'weekly':
          const week = this.getWeekNumber(now);
          period = `${now.getFullYear()}-W${week}`;
          break;
        case 'monthly':
          period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'regional':
          period = region || 'india';
          break;
        default:
          period = 'global';
      }

      let leaderboard = await Leaderboard.findOne({ type, period });
      
      if (!leaderboard || this.shouldUpdateLeaderboard(leaderboard)) {
        leaderboard = await this.generateLeaderboard(type, period, region, limit);
      }

      return leaderboard;
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      throw error;
    }
  }

  // Generate fresh leaderboard
  static async generateLeaderboard(type, period, region, limit) {
    try {
      let matchCriteria = {};
      let sortCriteria = { totalPoints: -1 };

      if (type === 'weekly') {
        const weekStart = this.getWeekStart(new Date());
        matchCriteria['weeklyProgress.weekStart'] = { $gte: weekStart };
        sortCriteria = { 'weeklyProgress.pointsEarned': -1 };
      }

      const pipeline = [
        { $match: matchCriteria },
        { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $sort: sortCriteria },
        { $limit: limit },
        {
          $project: {
            userId: 1,
            points: type === 'weekly' ? '$weeklyProgress.pointsEarned' : '$totalPoints',
            username: '$user.firstName',
            level: '$currentLevel',
            region: '$user.city'
          }
        }
      ];

      const results = await UserGamification.aggregate(pipeline);
      
      const rankings = results.map((result, index) => ({
        userId: result.userId,
        points: result.points,
        rank: index + 1,
        username: result.username,
        level: result.level,
        region: result.region
      }));

      const leaderboard = new Leaderboard({
        type,
        period,
        rankings,
        updatedAt: new Date()
      });

      await leaderboard.save();
      return leaderboard;
    } catch (error) {
      console.error('Error generating leaderboard:', error);
      throw error;
    }
  }

  // Create activity feed entry
  static async createActivityFeed(userId, type, title, description, relatedData = {}) {
    try {
      const activity = new ActivityFeed({
        user: userId,
        type,
        title,
        description,
        relatedData,
        visibility: 'public'
      });

      await activity.save();
      return activity;
    } catch (error) {
      console.error('Error creating activity feed:', error);
    }
  }

  // Send notification to user
  static async sendNotification(userId, type, title, message, actionUrl = null, actionData = {}) {
    try {
      const notification = new Notification({
        recipient: userId,
        type,
        title,
        message,
        actionUrl,
        actionData
      });

      await notification.save();
      return notification;
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Helper methods
  static getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }

  static getWeekStart(date) {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(date.setDate(diff));
  }

  static shouldUpdateLeaderboard(leaderboard) {
    const now = new Date();
    const lastUpdate = leaderboard.updatedAt;
    const hoursDiff = (now - lastUpdate) / (1000 * 60 * 60);
    return hoursDiff >= 1; // Update every hour
  }
}

module.exports = GamificationService;