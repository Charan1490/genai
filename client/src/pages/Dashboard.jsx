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
  BarChart3,
  Calendar,
  Clock,
  Zap,
  Activity,
  ChevronRight,
  Plus,
  User
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  RadialBarChart,
  RadialBar
} from 'recharts';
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

  // Chart data preparation
  const profileCompletion = getProfileCompletionPercentage();
  const assessmentStatus = getAssessmentCompletionStatus();
  const gamificationData = dashboardData.gamificationProgress || {};

  const progressData = [
    { name: 'Profile', completed: profileCompletion, color: '#3b82f6' },
    { name: 'Assessments', completed: Math.round((assessmentStatus.completed / assessmentStatus.total) * 100), color: '#10b981' },
    { name: 'Learning', completed: gamificationData.level ? ((gamificationData.level - 1) * 10) : 0, color: '#f59e0b' },
  ];

  const weeklyActivityData = [
    { day: 'Mon', activities: 5 },
    { day: 'Tue', activities: 8 },
    { day: 'Wed', activities: 12 },
    { day: 'Thu', activities: 6 },
    { day: 'Fri', activities: 15 },
    { day: 'Sat', activities: 10 },
    { day: 'Sun', activities: 7 },
  ];

  const skillProgressData = [
    { skill: 'Programming', progress: 75 },
    { skill: 'Communication', progress: 60 },
    { skill: 'Leadership', progress: 45 },
    { skill: 'Analytics', progress: 80 },
  ];

  const levelProgressData = [{
    name: 'Level Progress',
    value: gamificationData.level ? ((gamificationData.level - 1) * 10) : 0,
    fill: '#8b5cf6'
  }];

  if (dashboardData.loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="glass-card p-12 text-center border border-white/30">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-6"></div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Your Dashboard</h3>
          <p className="text-gray-600">Gathering your latest progress data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Welcome Header */}
        <div className="mb-10">
          <div className="glass-card p-8 border border-white/30">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-6 lg:mb-0">
                <div className="flex items-center space-x-4 mb-3">
                  <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                      Welcome back, <span className="bg-gradient-primary bg-clip-text text-transparent">
                        {user?.firstName || 'Student'}
                      </span>! 👋
                    </h1>
                    <p className="text-gray-700 text-lg font-medium mt-1">
                      Here's your career journey progress today
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="glass-card p-4 border border-primary-200">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-6 w-6 text-primary-600" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                      </p>
                      <p className="text-xs text-gray-600">
                        {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="glass-card p-4 border border-success-200">
                  <div className="flex items-center space-x-3">
                    <Activity className="h-6 w-6 text-success-600" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">Active</p>
                      <p className="text-xs text-gray-600">Learning Mode</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Profile Completion Card */}
          <div className="modern-card group hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                  <User className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Profile</p>
                  <p className="text-3xl font-bold text-gray-900">{profileCompletion}%</p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span className="font-medium">Completion Progress</span>
                <span className="font-bold text-blue-600">{profileCompletion}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${profileCompletion}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Assessment Progress Card */}
          <div className="modern-card group hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                  <Target className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Assessments</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {assessmentStatus.completed}/{assessmentStatus.total}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span className="font-medium">Completed Tests</span>
                <span className="font-bold text-green-600">{Math.round((assessmentStatus.completed / assessmentStatus.total) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${(assessmentStatus.completed / assessmentStatus.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Gamification Points Card */}
          <div className="modern-card group hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                  <Trophy className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Points</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {gamificationData.totalPoints || 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-warning-500" />
                  <span className="text-sm font-semibold text-gray-700">
                    Level {gamificationData.level || 1}
                  </span>
                </div>
                <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">
                  ACTIVE
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div className="modern-card group hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow relative">
                  <Bell className="h-7 w-7 text-white" />
                  {(dashboardData.notifications.count || 0) > 0 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-warning-500 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-white">
                        {dashboardData.notifications.count > 9 ? '9+' : dashboardData.notifications.count}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Notifications</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {dashboardData.notifications.count || 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700">Unread messages</span>
                </div>
                <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Progress Overview Chart */}
          <div className="lg:col-span-2 glass-card border border-white/30 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Progress Overview</h3>
                <p className="text-gray-600 text-sm mt-1">Your learning journey analytics</p>
              </div>
              <div className="p-3 bg-gradient-primary rounded-xl">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`${value}%`, 'Progress']}
                  />
                  <Bar 
                    dataKey="completed" 
                    radius={[4, 4, 0, 0]}
                    fill="#8884d8"
                  >
                    {progressData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Level Progress Radial Chart */}
          <div className="glass-card border border-white/30 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Level Progress</h3>
                <p className="text-gray-600 text-sm mt-1">Current achievement level</p>
              </div>
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                <Trophy className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={levelProgressData}>
                  <RadialBar
                    dataKey="value"
                    cornerRadius={10}
                    fill="#8b5cf6"
                  />
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold fill-gray-900">
                    {gamificationData.level || 1}
                  </text>
                  <text x="50%" y="60%" textAnchor="middle" dominantBaseline="middle" className="text-sm fill-gray-500">
                    Level
                  </text>
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">
                {gamificationData.totalPoints || 0} total points
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <div className="glass-card border border-white/30 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Weekly Activity</h3>
                <p className="text-gray-600 text-sm mt-1">Your engagement this week</p>
              </div>
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <Activity className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyActivityData}>
                  <defs>
                    <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="day" 
                    tick={{ fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="activities" 
                    stroke="#3b82f6" 
                    fillOpacity={1} 
                    fill="url(#colorActivity)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skills Progress */}
          <div className="glass-card border border-white/30 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Skills Progress</h3>
                <p className="text-gray-600 text-sm mt-1">Track your skill development</p>
              </div>
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <Target className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="space-y-6">
              {skillProgressData.map((skill, index) => (
                <div key={index} className="glass-card p-4 bg-white/50 border border-white/40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-gray-800">{skill.skill}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-gray-700">{skill.progress}%</span>
                      <div className={`w-3 h-3 rounded-full ${
                        skill.progress >= 70 ? 'bg-success-500' : 
                        skill.progress >= 50 ? 'bg-warning-500' : 'bg-error-500'
                      }`}></div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-700 shadow-sm ${
                        skill.progress >= 70 ? 'bg-gradient-to-r from-success-500 to-success-600' : 
                        skill.progress >= 50 ? 'bg-gradient-to-r from-warning-500 to-warning-600' : 'bg-gradient-to-r from-error-500 to-error-600'
                      }`}
                      style={{ width: `${skill.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Items and Quick Links */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Action Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Completion Action */}
            {profileCompletion < 100 && (
              <div className="glass-card border-l-4 border-l-blue-500 p-8 bg-gradient-to-r from-blue-50/80 to-white/80">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <CheckCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Complete Your Profile</h3>
                      <p className="text-gray-700 font-medium">Get personalized career recommendations</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 bg-blue-100 text-blue-800 text-sm font-bold rounded-xl border border-blue-200">
                    Step 1
                  </div>
                </div>
                <Link 
                  to="/profile"
                  className="btn btn-primary group"
                >
                  <span>Complete Profile</span>
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}

            {/* Assessment Action */}
            {assessmentStatus.completed < 3 && (
              <div className="glass-card border-l-4 border-l-green-500 p-8 bg-gradient-to-r from-green-50/80 to-white/80">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Target className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Take Career Assessments</h3>
                      <p className="text-gray-700 font-medium">Complete personality, skills, and interest assessments</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 bg-green-100 text-green-800 text-sm font-bold rounded-xl border border-green-200">
                    Step 2
                  </div>
                </div>
                <Link 
                  to="/assessment"
                  className="btn bg-green-600 text-white hover:bg-green-700 group"
                >
                  <span>Start Assessment</span>
                  <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}

            {/* Quick Actions Grid */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link 
                  to="/learning"
                  className="group flex flex-col items-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl hover:from-blue-100 hover:to-blue-200 transition-all duration-200"
                >
                  <div className="p-3 bg-blue-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">Learning</span>
                </Link>
                
                <Link 
                  to="/careers"
                  className="group flex flex-col items-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl hover:from-green-100 hover:to-green-200 transition-all duration-200"
                >
                  <div className="p-3 bg-green-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                    <Briefcase className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">Jobs</span>
                </Link>
                
                <Link 
                  to="/gamification"
                  className="group flex flex-col items-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl hover:from-purple-100 hover:to-purple-200 transition-all duration-200"
                >
                  <div className="p-3 bg-purple-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">Achievements</span>
                </Link>
                
                <Link 
                  to="/forum"
                  className="group flex flex-col items-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl hover:from-yellow-100 hover:to-yellow-200 transition-all duration-200"
                >
                  <div className="p-3 bg-yellow-600 rounded-lg mb-3 group-hover:scale-110 transition-transform">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">Community</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Recent Achievements */}
            {gamificationData.recentBadges && gamificationData.recentBadges.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Achievements</h3>
                  <Trophy className="h-5 w-5 text-yellow-500" />
                </div>
                <div className="space-y-3">
                  {gamificationData.recentBadges.slice(0, 3).map((badge, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <div className="p-2 bg-yellow-100 rounded-full">
                        <Star className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{badge.name}</p>
                        <p className="text-xs text-gray-600 truncate">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Profile Setup</span>
                  <span className="text-sm font-medium text-gray-900">{profileCompletion}%</span>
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
            <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-6 rounded-xl text-white">
              <div className="flex items-center space-x-2 mb-4">
                <Zap className="h-5 w-5" />
                <h3 className="text-lg font-semibold">Next Steps</h3>
              </div>
              <ul className="space-y-2 text-sm opacity-90">
                {profileCompletion < 100 && (
                  <li className="flex items-center space-x-2">
                    <Plus className="h-3 w-3" />
                    <span>Complete your profile information</span>
                  </li>
                )}
                {assessmentStatus.completed < 3 && (
                  <li className="flex items-center space-x-2">
                    <Plus className="h-3 w-3" />
                    <span>Finish your career assessments</span>
                  </li>
                )}
                <li className="flex items-center space-x-2">
                  <Plus className="h-3 w-3" />
                  <span>Explore personalized learning paths</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Plus className="h-3 w-3" />
                  <span>Connect with peers in your field</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;