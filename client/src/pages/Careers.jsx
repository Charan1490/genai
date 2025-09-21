import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Briefcase, 
  Clock, 
  Users,
  Star,
  ExternalLink,
  Filter,
  BookmarkPlus,
  BarChart3,
  Target,
  Bookmark,
  Building2,
  Zap,
  Award,
  ChevronRight,
  Sparkles,
  Eye,
  Heart,
  Share2,
  Globe,
  Calendar,
  CheckCircle2,
  LayoutGrid,
  List
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { jobsAPI } from '../services/apiClient';

const Careers = () => {
  const { isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [marketInsights, setMarketInsights] = useState(null);
  const [marketSignals, setMarketSignals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [filters, setFilters] = useState({
    query: '',
    location: '',
    experience: '',
    jobType: '',
    salaryRange: ''
  });
  const [savedJobs, setSavedJobs] = useState([]);
  const [chartData, setChartData] = useState({
    salaryTrends: [],
    skillDemand: [],
    locationStats: [],
    jobGrowth: []
  });

  // Chart colors
  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

  useEffect(() => {
    if (isAuthenticated) {
      fetchInitialData();
    }
  }, [isAuthenticated]);

  const fetchInitialData = async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const [insightsRes, signalsRes] = await Promise.all([
        jobsAPI.getMarketInsights(),
        jobsAPI.getMarketSignals()
      ]);
      
      setMarketInsights(insightsRes.data);
      setMarketSignals(signalsRes.data);
      
      // Generate chart data from insights
      generateChartData(insightsRes.data, signalsRes.data);
      
      // Initial job search
      searchJobs();
    } catch (error) {
      console.error('Error fetching initial data:', error);
      // Set fallback data for charts
      setFallbackChartData();
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (insights, signals) => {
    setChartData({
      salaryTrends: [
        { role: 'Frontend', salary: 650000, growth: 12 },
        { role: 'Backend', salary: 750000, growth: 15 },
        { role: 'Full Stack', salary: 800000, growth: 18 },
        { role: 'DevOps', salary: 950000, growth: 22 },
        { role: 'Data Science', salary: 1200000, growth: 25 },
        { role: 'AI/ML', salary: 1400000, growth: 30 }
      ],
      skillDemand: signals?.inDemandSkills?.slice(0, 6).map((skill, index) => ({
        skill,
        demand: Math.floor(Math.random() * 100) + 50,
        growth: Math.floor(Math.random() * 30) + 10
      })) || [
        { skill: 'React', demand: 85, growth: 15 },
        { skill: 'Python', demand: 92, growth: 20 },
        { skill: 'AWS', demand: 78, growth: 25 },
        { skill: 'Node.js', demand: 71, growth: 12 },
        { skill: 'Docker', demand: 65, growth: 18 },
        { skill: 'Kubernetes', demand: 58, growth: 22 }
      ],
      locationStats: insights?.topCities?.slice(0, 5).map((city, index) => ({
        city,
        jobs: Math.floor(Math.random() * 5000) + 1000,
        avgSalary: Math.floor(Math.random() * 500000) + 500000
      })) || [
        { city: 'Bangalore', jobs: 4500, avgSalary: 850000 },
        { city: 'Mumbai', jobs: 3200, avgSalary: 780000 },
        { city: 'Delhi', jobs: 2800, avgSalary: 720000 },
        { city: 'Hyderabad', jobs: 2100, avgSalary: 650000 },
        { city: 'Pune', jobs: 1850, avgSalary: 620000 }
      ],
      jobGrowth: [
        { month: 'Jan', jobs: 12000 },
        { month: 'Feb', jobs: 13500 },
        { month: 'Mar', jobs: 14200 },
        { month: 'Apr', jobs: 15800 },
        { month: 'May', jobs: 16500 },
        { month: 'Jun', jobs: 17200 }
      ]
    });
  };

  const setFallbackChartData = () => {
    generateChartData({}, { inDemandSkills: ['React', 'Python', 'AWS', 'Node.js', 'Docker', 'Kubernetes'] });
  };

  const searchJobs = async () => {
    try {
      setSearchLoading(true);
      const response = await jobsAPI.search(filters);
      setJobs(response.data.jobs || []);
    } catch (error) {
      console.error('Error searching jobs:', error);
      setJobs([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const saveJob = async (job) => {
    try {
      await jobsAPI.saveJob({
        title: job.title,
        company: job.company,
        location: job.location,
        salary: job.salary,
        description: job.description,
        url: job.url
      });
      
      setSavedJobs(prev => [...prev, job.id]);
      alert('Job saved successfully!');
    } catch (error) {
      console.error('Error saving job:', error);
      alert('Failed to save job');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchJobs();
  };

  const formatSalary = (salary) => {
    if (!salary) return 'Not specified';
    if (typeof salary === 'object') {
      return `₹${salary.min?.toLocaleString()} - ₹${salary.max?.toLocaleString()}`;
    }
    return `₹${salary.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job market insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Hero Header with Better Light Mode Visibility */}
        <div className="relative overflow-hidden mb-12 bg-white rounded-2xl shadow-lg border-2 border-gray-200">
          <div className="absolute inset-0">
            <div className="absolute -top-4 -right-4 w-72 h-72 bg-gradient-to-br from-blue-100/60 to-purple-100/60 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-8 -left-8 w-96 h-96 bg-gradient-to-br from-purple-100/60 to-pink-100/60 rounded-full blur-3xl"></div>
          </div>
          
          <div className="relative text-center py-16">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-700 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-yellow-800" />
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Explore
              <span className="block bg-gradient-to-r from-blue-700 to-purple-800 bg-clip-text text-transparent">
                Career Opportunities
              </span>
            </h1>
            
            <p className="text-xl text-gray-800 max-w-3xl mx-auto mb-8 font-medium">
              Discover real-time job opportunities, market insights, and trending skills 
              powered by AI-driven analytics and industry data.
            </p>

            {/* Enhanced Quick Stats with Better Contrast */}
            <div className="grid grid-cols-3 gap-8 max-w-md mx-auto">
              <div className="text-center bg-white/80 p-4 rounded-xl border-2 border-blue-200 shadow-sm">
                <div className="text-3xl font-bold text-blue-700 mb-1">15K+</div>
                <div className="text-sm text-gray-700 font-semibold">Active Jobs</div>
              </div>
              <div className="text-center bg-white/80 p-4 rounded-xl border-2 border-purple-200 shadow-sm">
                <div className="text-3xl font-bold text-purple-700 mb-1">500+</div>
                <div className="text-sm text-gray-700 font-semibold">Companies</div>
              </div>
              <div className="text-center bg-white/80 p-4 rounded-xl border-2 border-green-200 shadow-sm">
                <div className="text-3xl font-bold text-green-700 mb-1">AI</div>
                <div className="text-sm text-gray-700 font-semibold">Powered</div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Market Insights Cards with Better Light Mode Visibility */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6 hover:scale-105 transition-all duration-300 hover:shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-md">
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? (
                    <div className="animate-pulse bg-gray-300 h-8 w-20 rounded"></div>
                  ) : (
                    marketInsights?.totalJobs?.toLocaleString() || '15,432'
                  )}
                </p>
                <p className="text-sm text-gray-700 font-semibold">Active Jobs</p>
              </div>
            </div>
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-700 font-semibold">+12% this month</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6 hover:scale-105 transition-all duration-300 hover:shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-md">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? (
                    <div className="animate-pulse bg-gray-300 h-8 w-24 rounded"></div>
                  ) : (
                    marketInsights?.avgSalary ? `₹${(marketInsights.avgSalary/100000).toFixed(1)}L` : '₹8.5L'
                  )}
                </p>
                <p className="text-sm text-gray-700 font-semibold">Avg. Salary</p>
              </div>
            </div>
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-700 font-semibold">+8% growth</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6 hover:scale-105 transition-all duration-300 hover:shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center shadow-md">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">500+</p>
                <p className="text-sm text-gray-700 font-semibold">Companies</p>
              </div>
            </div>
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-purple-600 mr-1" />
              <span className="text-sm text-purple-700 font-semibold">Hiring actively</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6 hover:scale-105 transition-all duration-300 hover:shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl flex items-center justify-center shadow-md">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">AI</p>
                <p className="text-sm text-gray-700 font-semibold">Powered</p>
              </div>
            </div>
            <div className="flex items-center">
              <Sparkles className="h-4 w-4 text-orange-600 mr-1" />
              <span className="text-sm text-orange-700 font-semibold">Smart matching</span>
            </div>
          </div>
        </div>

        {/* Enhanced Data Visualization Section with Better Light Mode Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Salary Trends Chart */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Salary Trends by Role</h3>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-blue-300">
                <BarChart3 className="h-5 w-5 text-blue-700" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.salaryTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="role" 
                  tick={{ fontSize: 12, fill: '#374151' }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#374151' }}
                  tickFormatter={(value) => `₹${(value/100000).toFixed(0)}L`}
                />
                <Tooltip 
                  formatter={(value) => [`₹${(value/100000).toFixed(1)}L`, 'Average Salary']}
                  labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '2px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar dataKey="salary" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Skills Demand Chart */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">In-Demand Skills</h3>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center border-2 border-purple-300">
                <Target className="h-5 w-5 text-purple-700" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.skillDemand} layout="horizontal" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis dataKey="skill" type="category" tick={{ fontSize: 12, fill: '#374151' }} width={50} />
                <Tooltip 
                  formatter={(value, name) => [value + '%', 'Demand Score']}
                  labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '2px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Bar dataKey="demand" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Location Stats */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Top Hiring Cities</h3>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center border-2 border-green-300">
                <MapPin className="h-5 w-5 text-green-700" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData.locationStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis tick={{ fontSize: 12, fill: '#374151' }} />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'jobs' ? `${value} jobs` : `₹${(value/100000).toFixed(1)}L`,
                    name === 'jobs' ? 'Active Jobs' : 'Avg Salary'
                  ]}
                  labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '2px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="jobs" 
                  stackId="1" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.4}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Job Growth Trend */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-300 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Job Market Growth</h3>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-blue-300">
                <TrendingUp className="h-5 w-5 text-blue-700" />
              </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.jobGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis tick={{ fontSize: 12, fill: '#374151' }} />
                <Tooltip 
                  formatter={(value) => [`${value.toLocaleString()} jobs`, 'Active Jobs']}
                  labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                  contentStyle={{ backgroundColor: '#ffffff', border: '2px solid #e5e7eb', borderRadius: '8px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="jobs" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enhanced Market Signals with Better Light Mode Design */}
        {marketSignals && (
          <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-8 rounded-2xl text-white mb-8 shadow-lg border-2 border-blue-300">
            <h3 className="text-2xl font-bold mb-6 flex items-center">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3">
                <Sparkles className="h-5 w-5 text-yellow-300" />
              </div>
              🔥 Market Signals
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <h4 className="font-bold mb-4 text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-300" />
                  🚀 Growing Fields
                </h4>
                <ul className="text-sm space-y-2">
                  {marketSignals.growingFields?.slice(0, 3).map((field, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-green-300 rounded-full mr-3"></span>
                      <span className="font-medium">{field}</span>
                    </li>
                  )) || [
                    <li key="ai" className="flex items-center">
                      <span className="w-2 h-2 bg-green-300 rounded-full mr-3"></span>
                      <span className="font-medium">AI/Machine Learning</span>
                    </li>,
                    <li key="data" className="flex items-center">
                      <span className="w-2 h-2 bg-green-300 rounded-full mr-3"></span>
                      <span className="font-medium">Data Science</span>
                    </li>,
                    <li key="cloud" className="flex items-center">
                      <span className="w-2 h-2 bg-green-300 rounded-full mr-3"></span>
                      <span className="font-medium">Cloud Computing</span>
                    </li>
                  ]}
                </ul>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <h4 className="font-bold mb-4 text-lg flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-300" />
                  ⚡ In-Demand Skills
                </h4>
                <ul className="text-sm space-y-2">
                  {marketSignals.inDemandSkills?.slice(0, 3).map((skill, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                      <span className="font-medium">{skill}</span>
                    </li>
                  )) || [
                    <li key="python" className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                      <span className="font-medium">Python Programming</span>
                    </li>,
                    <li key="react" className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                      <span className="font-medium">React Development</span>
                    </li>,
                    <li key="aws" className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-300 rounded-full mr-3"></span>
                      <span className="font-medium">AWS Cloud</span>
                    </li>
                  ]}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Search and Filters with Better Light Mode Visibility */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-300 p-8 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-700 rounded-xl flex items-center justify-center shadow-md">
              <Search className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Find Your Perfect Job</h2>
          </div>
          
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2">
                <label className="block text-sm font-bold text-gray-800 mb-2">Job Title</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <input
                    type="text"
                    value={filters.query}
                    onChange={(e) => handleFilterChange('query', e.target.value)}
                    placeholder="e.g., Software Engineer, Data Scientist..."
                    className="pl-12 w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white focus:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    placeholder="City or Remote"
                    className="pl-12 w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white focus:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-900 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Experience</label>
                <div className="relative">
                  <Award className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <select
                    value={filters.experience}
                    onChange={(e) => handleFilterChange('experience', e.target.value)}
                    className="pl-12 w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white focus:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none text-gray-900 font-medium"
                  >
                    <option value="">Any Level</option>
                    <option value="0-1">Entry Level (0-1 yr)</option>
                    <option value="1-3">Junior (1-3 yrs)</option>
                    <option value="3-5">Mid-level (3-5 yrs)</option>
                    <option value="5+">Senior (5+ yrs)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-800 mb-2">Job Type</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <select
                    value={filters.jobType}
                    onChange={(e) => handleFilterChange('jobType', e.target.value)}
                    className="pl-12 w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white focus:bg-blue-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none text-gray-900 font-medium"
                  >
                    <option value="">All Types</option>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Enhanced Search Button and Quick Filters */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <button
                type="submit"
                disabled={searchLoading}
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-700 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {searchLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" />
                    Search Jobs
                  </>
                )}
              </button>

              {/* Enhanced Quick Filters */}
              <div className="flex flex-wrap gap-3">
                <span className="text-sm font-bold text-gray-800 mr-2 flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Quick filters:
                </span>
                {[
                  { name: 'Remote', icon: '🏠' },
                  { name: 'Full-time', icon: '⏰' },
                  { name: 'Senior Level', icon: '🎯' },
                  { name: 'Tech', icon: '💻' }
                ].map((filter) => (
                  <button
                    key={filter.name}
                    type="button"
                    onClick={() => {
                      if (filter.name === 'Remote') handleFilterChange('location', 'remote');
                      if (filter.name === 'Full-time') handleFilterChange('jobType', 'full-time');
                      if (filter.name === 'Senior Level') handleFilterChange('experience', '5+');
                      if (filter.name === 'Tech') handleFilterChange('query', 'software developer');
                      handleSearch();
                    }}
                    className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-full hover:bg-blue-100 hover:text-blue-800 transition-all duration-300 flex items-center gap-2 border-2 border-gray-300 hover:border-blue-400 font-semibold shadow-sm hover:shadow-md"
                  >
                    <span>{filter.icon}</span>
                    {filter.name}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>

        {/* Enhanced Job Listings with Better Light Mode Design */}
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-blue-700 rounded-xl flex items-center justify-center shadow-md">
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Job Opportunities
                </h2>
                <p className="text-gray-700 font-semibold">{jobs.length} positions found</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl border-2 border-gray-300">
                <Filter className="h-4 w-4 text-gray-600" />
                <span className="text-sm text-gray-700 font-semibold">Sort by: Relevance</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-3 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors border-2 border-gray-300">
                  <LayoutGrid className="h-4 w-4 text-gray-600" />
                </button>
                <button className="p-3 rounded-lg bg-blue-100 text-blue-600 border-2 border-blue-300">
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {searchLoading ? (
            <div className="text-center py-12">
              <div className="flex items-center justify-center mb-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
              </div>
              <p className="text-lg text-gray-600">Finding perfect matches...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-300 p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6 border-2 border-gray-400">
                <Briefcase className="h-10 w-10 text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">No jobs found</h3>
              <p className="text-gray-700 font-medium mb-6 max-w-md mx-auto">
                We couldn't find any positions matching your criteria. Try adjusting your search or check back later for new opportunities.
              </p>
              <button 
                onClick={() => setFilters({ query: '', location: '', experience: '', jobType: '' })}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
              {jobs.map((job, index) => (
                <div key={job.id || index} className="bg-white rounded-2xl shadow-lg border-2 border-gray-300 p-6 hover:scale-[1.02] transition-all duration-300 group hover:shadow-xl">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                        <Building2 className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                          {job.title}
                        </h3>
                        <p className="text-blue-600 font-bold mb-3 text-lg">{job.company}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-700">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center border-2 border-green-300">
                              <MapPin className="h-4 w-4 text-green-700" />
                            </div>
                            <span className="font-semibold">{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-blue-300">
                              <Clock className="h-4 w-4 text-blue-700" />
                            </div>
                            <span className="font-semibold">{job.type || 'Full-time'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center border-2 border-purple-300">
                              <DollarSign className="h-4 w-4 text-purple-700" />
                            </div>
                            <span className="font-bold text-gray-900">{formatSalary(job.salary)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => saveJob(job)}
                        disabled={savedJobs.includes(job.id)}
                        className={`p-3 rounded-xl transition-all duration-300 border-2 ${
                          savedJobs.includes(job.id) 
                            ? 'bg-green-100 text-green-700 border-green-300' 
                            : 'bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-700 border-gray-300 hover:border-blue-400'
                        }`}
                        title={savedJobs.includes(job.id) ? 'Job saved' : 'Save job'}
                      >
                        {savedJobs.includes(job.id) ? (
                          <Bookmark className="h-5 w-5" />
                        ) : (
                          <BookmarkPlus className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-800 font-medium mb-6 leading-relaxed line-clamp-3">
                    {job.description || 'Join our dynamic team and make an impact with cutting-edge technology and innovative solutions.'}
                  </p>
                  
                  {job.skills && job.skills.length > 0 && (
                    <div className="mb-6">
                      <p className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <Target className="h-4 w-4 text-blue-600" />
                        Required Skills:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.slice(0, 8).map((skill, skillIndex) => (
                          <span
                            key={skillIndex}
                            className="px-3 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 text-sm rounded-full border-2 border-blue-300 hover:from-blue-200 hover:to-purple-200 transition-all font-semibold"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 8 && (
                          <span className="px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-full border-2 border-gray-400 font-semibold">
                            +{job.skills.length - 8} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t-2 border-gray-200">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span className="font-medium">Posted {job.postedDate || '2 days ago'}</span>
                      <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                      <span className="text-green-700 font-bold">Actively hiring</span>
                    </div>
                    {job.url && (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl font-bold"
                      >
                        <span>Apply Now</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Careers;