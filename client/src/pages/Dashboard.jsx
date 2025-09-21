import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  TrendingUp, 
  Award, 
  Users, 
  CheckCircle, 
  AlertCircle,
  Target,
  Briefcase,
  Star,
  Trophy,
  Bell,
  BarChart3
} from 'lucide-react';
import { userAPI, assessmentAPI, gamificationAPI, learningAPI, notificationsAPI } from '../services/apiClient';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    profile: null,
    assessmentStatus: null,
    gamificationProgress: null,
    learningProgress: null,
    notifications: [],
    loading: true
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    if (!isAuthenticated) return;
    
    try {
      const [
        profileRes,
        assessmentRes,
        gamificationRes,
        notificationsRes
      ] = await Promise.all([
        userAPI.getProfile(),
        assessmentAPI.getStatus(),
        gamificationAPI.getProgress(),
        notificationsAPI.getUnreadCount()
      ]);

      setDashboardData({
        profile: profileRes.data.data?.user || profileRes.data,
        assessmentStatus: assessmentRes.data.data || assessmentRes.data,
        gamificationProgress: gamificationRes.data.data || gamificationRes.data,
        notifications: notificationsRes.data.data || notificationsRes.data,
        loading: false
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData(prev => ({ ...prev, loading: false }));
    }
  };

  const getProfileCompletionPercentage = () => {
    if (!dashboardData.profile) return 0;
    const profile = dashboardData.profile;
    
    // Use backend calculated completion if available, otherwise calculate on frontend
    if (profile.profileCompletion !== undefined) {
      return profile.profileCompletion;
    }
    
    const fields = [
      profile.firstName, profile.lastName, profile.email, profile.phone,
      profile.dateOfBirth, profile.gender, profile.currentEducationLevel, 
      profile.stream, profile.currentYear, profile.institution, 
      profile.state, profile.city, profile.careerInterests
    ];
    const completed = fields.filter(field => {
      if (Array.isArray(field)) {
        return field && field.length > 0;
      }
      return field && field !== '';
    }).length;
    return Math.round((completed / fields.length) * 100);
  };

  const getAssessmentCompletionStatus = () => {
    if (!dashboardData.assessmentStatus) return { completed: 0, total: 3 };
    const status = dashboardData.assessmentStatus;
    let completed = 0;
    if (status.personalityCompleted) completed++;
    if (status.skillsCompleted) completed++;
    if (status.interestsCompleted) completed++;
    return { completed, total: 3 };
  };

  if (dashboardData.loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const profileCompletion = getProfileCompletionPercentage();
  const assessmentStatus = getAssessmentCompletionStatus();
  const gamificationData = dashboardData.gamificationProgress || {};

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName || 'Student'}! 👋
          </h1>
          <p className="text-gray-600">Your personalized career dashboard</p>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Profile Completion */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Profile Completion</p>
                <p className="text-2xl font-bold text-gray-900">{profileCompletion}%</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
          </div>

          {/* Assessment Progress */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assessments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assessmentStatus.completed}/{assessmentStatus.total}
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <Target className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">Completed assessments</p>
          </div>

          {/* Gamification Points */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Points</p>
                <p className="text-2xl font-bold text-gray-900">
                  {gamificationData.totalPoints || 0}
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-full">
                <Trophy className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Level {gamificationData.level || 1}
            </p>
          </div>

          {/* Notifications */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Notifications</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.notifications.count || 0}
                </p>
              </div>
              <div className="p-3 bg-red-50 rounded-full">
                <Bell className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">Unread messages</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Action Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Profile Completion */}
            {profileCompletion < 100 && (
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Complete Your Profile
                  </h3>
                  <span className="text-sm text-blue-600 font-medium">Step 1</span>
                </div>
                <p className="text-gray-600 mb-4">
                  Complete your profile to get personalized career recommendations.
                </p>
                <Link 
                  to="/profile"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Complete Profile
                </Link>
              </div>
            )}

            {/* Step 2: Assessments */}
            {assessmentStatus.completed < 3 && (
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Take Career Assessments
                  </h3>
                  <span className="text-sm text-green-600 font-medium">Step 3</span>
                </div>
                <p className="text-gray-600 mb-4">
                  Complete personality, skills, and interest assessments for better career matching.
                </p>
                <Link 
                  to="/assessment"
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  Start Assessment
                </Link>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link 
                  to="/learning"
                  className="flex flex-col items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Learning</span>
                </Link>
                
                <Link 
                  to="/careers"
                  className="flex flex-col items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <Briefcase className="h-8 w-8 text-green-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Jobs</span>
                </Link>
                
                <Link 
                  to="/gamification"
                  className="flex flex-col items-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
                >
                  <Award className="h-8 w-8 text-yellow-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Achievements</span>
                </Link>
                
                <Link 
                  to="/social"
                  className="flex flex-col items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                >
                  <Users className="h-8 w-8 text-purple-600 mb-2" />
                  <span className="text-sm font-medium text-gray-900">Community</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column - Progress & Stats */}
          <div className="space-y-6">
            {/* Recent Achievements */}
            {gamificationData.recentBadges && gamificationData.recentBadges.length > 0 && (
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Achievements
                </h3>
                <div className="space-y-3">
                  {gamificationData.recentBadges.slice(0, 3).map((badge, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="p-2 bg-yellow-50 rounded-full">
                        <Star className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{badge.name}</p>
                        <p className="text-xs text-gray-600">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Career Progress */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Career Journey Progress
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Profile Setup</span>
                  <span className="text-sm font-medium text-gray-900">
                    {profileCompletion}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Assessments</span>
                  <span className="text-sm font-medium text-gray-900">
                    {Math.round((assessmentStatus.completed / assessmentStatus.total) * 100)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Learning Progress</span>
                  <span className="text-sm font-medium text-gray-900">
                    {gamificationData.level ? ((gamificationData.level - 1) * 10) : 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 rounded-lg text-white">
              <h3 className="text-lg font-semibold mb-4">🚀 Next Steps</h3>
              <ul className="space-y-2 text-sm">
                {profileCompletion < 100 && (
                  <li>• Complete your profile information</li>
                )}
                {assessmentStatus.completed < 3 && (
                  <li>• Finish your career assessments</li>
                )}
                <li>• Explore personalized learning paths</li>
                <li>• Connect with peers in your field</li>
                <li>• Set weekly learning goals</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;