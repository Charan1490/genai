import React, { useState, useEffect } from 'react';
import './GamificationDashboard.css';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';

const GamificationDashboard = () => {
  const { isAuthenticated } = useAuth();
  const [userProgress, setUserProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isAuthenticated) {
      fetchGamificationData();
    }
  }, [isAuthenticated]);

  const fetchGamificationData = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const [progressRes, leaderboardRes, achievementsRes] = await Promise.all([
        apiClient.get('/gamification/progress'),
        apiClient.get('/gamification/leaderboard'),
        apiClient.get('/gamification/achievements')
      ]);

      setUserProgress(progressRes.data.data);
      setLeaderboard(leaderboardRes.data.data);
      setAchievements(achievementsRes.data.data);
    } catch (error) {
      console.error('Error fetching gamification data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level) => {
    const levels = [
      { level: 1, title: 'Beginner Explorer', color: '#94A3B8', icon: '🌱' },
      { level: 2, title: 'Curious Learner', color: '#06B6D4', icon: '🔍' },
      { level: 3, title: 'Skill Builder', color: '#10B981', icon: '🛠️' },
      { level: 4, title: 'Career Mapper', color: '#84CC16', icon: '🗺️' },
      { level: 5, title: 'Path Finder', color: '#F59E0B', icon: '🧭' },
      { level: 6, title: 'Goal Achiever', color: '#F97316', icon: '🎯' },
      { level: 7, title: 'Mentor Seeker', color: '#EF4444', icon: '🤝' },
      { level: 8, title: 'Industry Expert', color: '#8B5CF6', icon: '⭐' },
      { level: 9, title: 'Career Leader', color: '#EC4899', icon: '👑' },
      { level: 10, title: 'Career Guru', color: '#F59E0B', icon: '🏆' }
    ];
    return levels.find(l => l.level === level) || levels[0];
  };

  const getProgressPercentage = () => {
    if (!userProgress) return 0;
    const currentLevelInfo = getLevelInfo(userProgress.currentLevel);
    const nextLevelInfo = getLevelInfo(userProgress.currentLevel + 1);
    
    if (!nextLevelInfo) return 100; // Max level reached
    
    const currentLevelPoints = currentLevelInfo.level === 1 ? 0 : (currentLevelInfo.level - 1) * 100;
    const nextLevelPoints = nextLevelInfo.level * 100;
    const progress = ((userProgress.totalPoints - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    
    return Math.min(Math.max(progress, 0), 100);
  };

  const renderOverviewTab = () => (
    <div className="overview-tab">
      {/* Level Progress Card */}
      <div className="progress-card">
        <div className="level-header">
          <div className="level-info">
            <div className="level-icon">{getLevelInfo(userProgress?.currentLevel).icon}</div>
            <div>
              <h3 className="level-title">{getLevelInfo(userProgress?.currentLevel).title}</h3>
              <p className="level-subtitle">Level {userProgress?.currentLevel || 1}</p>
            </div>
          </div>
          <div className="points-display">
            <span className="points">{userProgress?.totalPoints || 0}</span>
            <span className="points-label">Points</span>
          </div>
        </div>
        
        <div className="progress-bar-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${getProgressPercentage()}%`,
                backgroundColor: getLevelInfo(userProgress?.currentLevel).color
              }}
            ></div>
          </div>
          <div className="progress-text">
            {userProgress?.currentLevel < 10 ? (
              <span>
                {Math.round(getProgressPercentage())}% to {getLevelInfo(userProgress?.currentLevel + 1).title}
              </span>
            ) : (
              <span>Maximum level reached! 🎉</span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h4>{userProgress?.badges?.length || 0}</h4>
            <p>Badges Earned</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h4>{userProgress?.currentStreak || 0}</h4>
            <p>Day Streak</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h4>{userProgress?.completedAssessments || 0}</h4>
            <p>Assessments</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h4>{userProgress?.skillsImproved || 0}</h4>
            <p>Skills Improved</p>
          </div>
        </div>
      </div>

      {/* Recent Badges */}
      <div className="recent-badges">
        <h3>Recent Achievements</h3>
        <div className="badges-grid">
          {userProgress?.badges?.slice(-6).map((badge, index) => (
            <div key={index} className="badge-item">
              <div className="badge-icon">{badge.icon}</div>
              <div className="badge-info">
                <h4>{badge.name}</h4>
                <p>{badge.description}</p>
                <span className="badge-date">
                  {new Date(badge.earnedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLeaderboardTab = () => (
    <div className="leaderboard-tab">
      <div className="leaderboard-header">
        <h3>🏆 Weekly Leaderboard</h3>
        <p>Top performers this week</p>
      </div>
      
      <div className="leaderboard-list">
        {leaderboard.map((user, index) => (
          <div key={user.userId} className={`leaderboard-item ${index < 3 ? 'top-three' : ''}`}>
            <div className="rank">
              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
            </div>
            <div className="user-info">
              <img 
                src={user.profilePicture || '/default-avatar.png'} 
                alt={user.name}
                className="user-avatar"
              />
              <div>
                <h4>{user.name}</h4>
                <p>Level {user.level} • {getLevelInfo(user.level).title}</p>
              </div>
            </div>
            <div className="user-points">
              {user.weeklyPoints} pts
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBadgesTab = () => (
    <div className="badges-tab">
      <div className="badges-header">
        <h3>🎖️ Badge Collection</h3>
        <p>Earned {userProgress?.badges?.length || 0} out of {achievements.length} badges</p>
      </div>
      
      <div className="badges-categories">
        {Object.entries(
          achievements.reduce((acc, achievement) => {
            const category = achievement.category || 'General';
            if (!acc[category]) acc[category] = [];
            acc[category].push(achievement);
            return acc;
          }, {})
        ).map(([category, categoryAchievements]) => (
          <div key={category} className="badge-category">
            <h4>{category}</h4>
            <div className="category-badges">
              {categoryAchievements.map((achievement) => {
                const isEarned = userProgress?.badges?.some(b => b.achievementId === achievement.id);
                return (
                  <div 
                    key={achievement.id} 
                    className={`achievement-badge ${isEarned ? 'earned' : 'locked'}`}
                  >
                    <div className="badge-icon-large">{achievement.icon}</div>
                    <h5>{achievement.name}</h5>
                    <p>{achievement.description}</p>
                    {isEarned && <div className="earned-indicator">✓</div>}
                    {!isEarned && (
                      <div className="progress-info">
                        {achievement.progress || 0}/{achievement.requirement} 
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="gamification-dashboard loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="gamification-dashboard">
      <div className="dashboard-header">
        <h2>🎮 Your Journey</h2>
        <p>Track your progress and achievements</p>
      </div>

      <div className="dashboard-tabs">
        <button 
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button 
          className={`tab-button ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          🏆 Leaderboard
        </button>
        <button 
          className={`tab-button ${activeTab === 'badges' ? 'active' : ''}`}
          onClick={() => setActiveTab('badges')}
        >
          🎖️ Badges
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'leaderboard' && renderLeaderboardTab()}
        {activeTab === 'badges' && renderBadgesTab()}
      </div>
    </div>
  );
};

export default GamificationDashboard;