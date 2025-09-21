import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  Star, 
  Award, 
  Target, 
  Zap, 
  Crown, 
  Medal, 
  Flame,
  TrendingUp,
  Users,
  Calendar,
  Gift,
  CheckCircle,
  Lock,
  ChevronUp,
  ChevronDown,
  BarChart3,
  Activity,
  Clock,
  Sparkles,
  Heart,
  BookOpen,
  Brain,
  Briefcase
} from 'lucide-react';
// Custom circular progress component - no external dependencies needed
import { gamificationAPI } from '../services/apiClient';

// Simple Custom Circular Progress Component
const CircularProgress = ({ value, size = 96, children }) => {
  const radius = (size - 8) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
      >
        <circle
          stroke="rgba(255,255,255,0.2)"
          fill="transparent"
          strokeWidth="4"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          stroke="#FBD38D"
          fill="transparent"
          strokeWidth="4"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{
            transition: 'stroke-dashoffset 1s ease-in-out',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

const GamificationDashboard = () => {
  const { isAuthenticated } = useAuth();
  const [userProgress, setUserProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('all');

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
        gamificationAPI.getProgress(),
        gamificationAPI.getLeaderboard('weekly'),
        gamificationAPI.getAchievements()
      ]);

      setUserProgress(progressRes.data.data || progressRes.data);
      setLeaderboard(leaderboardRes.data.data?.rankings || leaderboardRes.data?.rankings || []);
      setAchievements(achievementsRes.data.data || achievementsRes.data || []);
    } catch (error) {
      console.error('Error fetching gamification data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level) => {
    const levels = [
      { level: 1, title: 'Beginner Explorer', color: '#94A3B8', icon: '🌱', bgColor: 'bg-slate-100', textColor: 'text-slate-700' },
      { level: 2, title: 'Curious Learner', color: '#06B6D4', icon: '🔍', bgColor: 'bg-cyan-100', textColor: 'text-cyan-700' },
      { level: 3, title: 'Skill Builder', color: '#10B981', icon: '🛠️', bgColor: 'bg-emerald-100', textColor: 'text-emerald-700' },
      { level: 4, title: 'Career Mapper', color: '#84CC16', icon: '🗺️', bgColor: 'bg-lime-100', textColor: 'text-lime-700' },
      { level: 5, title: 'Path Finder', color: '#F59E0B', icon: '🧭', bgColor: 'bg-amber-100', textColor: 'text-amber-700' },
      { level: 6, title: 'Goal Achiever', color: '#F97316', icon: '🎯', bgColor: 'bg-orange-100', textColor: 'text-orange-700' },
      { level: 7, title: 'Mentor Seeker', color: '#EF4444', icon: '🤝', bgColor: 'bg-red-100', textColor: 'text-red-700' },
      { level: 8, title: 'Industry Expert', color: '#8B5CF6', icon: '⭐', bgColor: 'bg-violet-100', textColor: 'text-violet-700' },
      { level: 9, title: 'Career Leader', color: '#EC4899', icon: '👑', bgColor: 'bg-pink-100', textColor: 'text-pink-700' },
      { level: 10, title: 'Career Guru', color: '#F59E0B', icon: '🏆', bgColor: 'bg-gradient-to-r from-yellow-400 to-orange-500', textColor: 'text-white' }
    ];
    return levels.find(l => l.level === level) || levels[0];
  };

  const getProgressPercentage = () => {
    if (!userProgress) return 0;
    const currentLevelInfo = getLevelInfo(userProgress.currentLevel);
    const nextLevelInfo = getLevelInfo(userProgress.currentLevel + 1);
    
    if (!nextLevelInfo) return 100;
    
    const currentLevelPoints = currentLevelInfo.level === 1 ? 0 : (currentLevelInfo.level - 1) * 100;
    const nextLevelPoints = nextLevelInfo.level * 100;
    const progress = ((userProgress.totalPoints - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    
    return Math.min(Math.max(progress, 0), 100);
  };

  const getBadgeCategories = () => {
    const categories = ['all', ...new Set(achievements.map(a => a.category).filter(Boolean))];
    return categories;
  };

  const getFilteredAchievements = () => {
    if (selectedCategory === 'all') return achievements;
    return achievements.filter(a => a.category === selectedCategory);
  };

  const isAchievementEarned = (achievementId) => {
    return userProgress?.badges?.some(b => b.achievementId === achievementId || b.badgeId === achievementId);
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'assessment': return <Brain className="w-4 h-4" />;
      case 'learning': return <BookOpen className="w-4 h-4" />;
      case 'career': return <Briefcase className="w-4 h-4" />;
      case 'social': return <Users className="w-4 h-4" />;
      case 'milestone': return <Trophy className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading your achievements...</p>
        </div>
      </div>
    );
  }

  const renderOverviewTab = () => {
    const currentLevel = getLevelInfo(userProgress?.currentLevel || 1);
    const nextLevel = getLevelInfo((userProgress?.currentLevel || 1) + 1);
    const progressPercentage = getProgressPercentage();

    return (
      <div className="space-y-8">
        {/* Hero Level Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-blue-800 rounded-3xl p-8 text-white">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl">
                  {currentLevel.icon}
                </div>
                <div>
                  <h2 className="text-3xl font-bold mb-1">{currentLevel.title}</h2>
                  <p className="text-purple-100 text-lg">Level {userProgress?.currentLevel || 1}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold mb-1">{userProgress?.totalPoints || 0}</div>
                <div className="text-purple-200">Total Points</div>
              </div>
            </div>

            {/* Progress Ring */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                {nextLevel && userProgress?.currentLevel < 10 ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/90">Progress to {nextLevel.title}</span>
                      <span className="text-white font-semibold">{Math.round(progressPercentage)}%</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                    <p className="text-purple-200 text-sm mt-2">
                      {((nextLevel.level * 100) - (userProgress?.totalPoints || 0))} points to next level
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Crown className="w-12 h-12 mx-auto mb-2 text-yellow-300" />
                    <p className="text-yellow-200 font-semibold">Maximum Level Achieved! 🎉</p>
                  </div>
                )}
              </div>
              
              {/* Circular Progress */}
              <div className="ml-8">
                <CircularProgress 
                  value={userProgress?.currentLevel < 10 ? progressPercentage : 100}
                  size={96}
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{userProgress?.currentLevel || 1}</div>
                    <div className="text-xs text-purple-200">Level</div>
                  </div>
                </CircularProgress>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="modern-card p-6 hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{userProgress?.badges?.length || 0}</p>
                <p className="text-sm text-gray-600">Badges Earned</p>
              </div>
            </div>
          </div>

          <div className="modern-card p-6 hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{userProgress?.currentStreak || 0}</p>
                <p className="text-sm text-gray-600">Day Streak</p>
              </div>
            </div>
          </div>

          <div className="modern-card p-6 hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{userProgress?.completedAssessments || 0}</p>
                <p className="text-sm text-gray-600">Assessments</p>
              </div>
            </div>
          </div>

          <div className="modern-card p-6 hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{userProgress?.skillsImproved || 0}</p>
                <p className="text-sm text-gray-600">Skills Improved</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Achievements */}
        {userProgress?.badges && userProgress.badges.length > 0 && (
          <div className="modern-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-yellow-500" />
                Recent Achievements
              </h3>
              <button 
                onClick={() => setActiveTab('achievements')}
                className="text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                View All →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userProgress.badges.slice(-6).map((badge, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100">
                  <div className="text-2xl">{badge.icon || '🏆'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{badge.name}</p>
                    <p className="text-sm text-gray-600 truncate">{badge.description}</p>
                    <p className="text-xs text-purple-600 mt-1">
                      {new Date(badge.earnedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderLeaderboardTab = () => (
    <div className="space-y-6">
      <div className="modern-card p-6">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Weekly Leaderboard</h3>
          <p className="text-gray-600">See how you rank against other learners this week</p>
        </div>

        <div className="space-y-3">
          {leaderboard.length > 0 ? leaderboard.map((user, index) => {
            const isCurrentUser = user.userId === userProgress?.userId;
            return (
              <div 
                key={user.userId || index} 
                className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
                  index < 3 
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200' 
                    : isCurrentUser
                    ? 'bg-purple-50 border-2 border-purple-200'
                    : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                    index === 0 ? 'bg-yellow-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-orange-600 text-white' :
                    'bg-gray-200 text-gray-700'
                  }`}>
                    {index < 3 ? (
                      index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'
                    ) : (
                      `#${index + 1}`
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {user.name ? user.name.charAt(0) : (user.username ? user.username.charAt(0) : 'U')}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {user.name || user.username || 'Unknown User'}
                        {isCurrentUser && <span className="text-purple-600 ml-2">(You)</span>}
                      </p>
                      <p className="text-sm text-gray-600">
                        Level {user.level || 1} • {getLevelInfo(user.level || 1).title}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{user.weeklyPoints || user.points || 0}</p>
                  <p className="text-sm text-gray-600">points</p>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">No leaderboard data available</p>
              <p className="text-gray-500 text-sm">Complete more activities to see your ranking!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderAchievementsTab = () => {
    const categories = getBadgeCategories();
    const filteredAchievements = getFilteredAchievements();

    return (
      <div className="space-y-6">
        <div className="modern-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Badge Collection</h3>
              <p className="text-gray-600">
                Earned {userProgress?.badges?.length || 0} out of {achievements.length} badges
              </p>
            </div>
            
            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                    selectedCategory === category
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category === 'all' ? 'All Badges' : category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAchievements.map((achievement) => {
              const isEarned = isAchievementEarned(achievement.id);
              const earnedBadge = userProgress?.badges?.find(b => 
                b.achievementId === achievement.id || b.badgeId === achievement.id
              );

              return (
                <div 
                  key={achievement.id} 
                  className={`relative p-6 rounded-2xl border-2 transition-all duration-200 transform hover:scale-105 ${
                    isEarned 
                      ? 'bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200 shadow-lg' 
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {/* Earned Indicator */}
                  {isEarned && (
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  )}

                  {/* Badge Icon */}
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-4xl mb-4 mx-auto ${
                    isEarned ? 'bg-white shadow-md' : 'bg-gray-200'
                  }`}>
                    {isEarned ? achievement.icon || '🏆' : '🔒'}
                  </div>

                  {/* Badge Info */}
                  <div className="text-center">
                    <h4 className={`text-lg font-semibold mb-2 ${
                      isEarned ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {achievement.name}
                    </h4>
                    <p className={`text-sm mb-3 ${
                      isEarned ? 'text-gray-700' : 'text-gray-400'
                    }`}>
                      {achievement.description}
                    </p>

                    {/* Category and Points */}
                    <div className="flex items-center justify-between">
                      <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs ${
                        isEarned ? 'bg-purple-100 text-purple-700' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {getCategoryIcon(achievement.category)}
                        <span className="capitalize">{achievement.category || 'General'}</span>
                      </div>
                      <div className={`text-sm font-semibold ${
                        isEarned ? 'text-purple-600' : 'text-gray-400'
                      }`}>
                        +{achievement.points || achievement.pointsReward || 0} pts
                      </div>
                    </div>

                    {/* Earned Date */}
                    {isEarned && earnedBadge?.earnedAt && (
                      <div className="mt-3 text-xs text-purple-600 bg-purple-50 rounded-lg py-1 px-2">
                        Earned {new Date(earnedBadge.earnedAt).toLocaleDateString()}
                      </div>
                    )}

                    {/* Progress Indicator for Locked Badges */}
                    {!isEarned && achievement.progress !== undefined && (
                      <div className="mt-3">
                        <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress || 0}/{achievement.requirement || 100}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${Math.min(((achievement.progress || 0) / (achievement.requirement || 100)) * 100, 100)}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredAchievements.length === 0 && (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">No badges in this category</p>
              <p className="text-gray-500 text-sm">Try a different category or complete more activities!</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-yellow-800" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Your Achievement
            <span className="block bg-gradient-to-r from-purple-600 to-blue-700 bg-clip-text text-transparent">
              Journey
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Track your progress, earn badges, and compete with peers on your career discovery journey
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-2xl p-2 shadow-sm border border-gray-200">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'leaderboard', label: 'Leaderboard', icon: Crown },
              { id: 'achievements', label: 'Achievements', icon: Award }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-blue-700 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'leaderboard' && renderLeaderboardTab()}
          {activeTab === 'achievements' && renderAchievementsTab()}
        </div>
      </div>
    </div>
  );
};

export default GamificationDashboard;
