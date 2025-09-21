import axios from 'axios';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    // Transform any location objects to prevent React rendering errors
    if (response.data) {
      response.data = transformLocationObjects(response.data);
    }
    return response;
  },
  (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Don't redirect if already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Helper function to transform location objects to strings
const transformLocationObjects = (data) => {
  if (data === null || data === undefined || typeof data !== 'object') {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(transformLocationObjects);
  }
  
  const transformed = { ...data };
  
  // Check for location objects and convert to strings
  if (transformed.location && typeof transformed.location === 'object' && !Array.isArray(transformed.location)) {
    const { city, state, country } = transformed.location;
    const parts = [city, state, country].filter(Boolean);
    transformed.location = parts.join(', ');
  }
  
  // Recursively transform nested objects
  Object.keys(transformed).forEach(key => {
    if (typeof transformed[key] === 'object') {
      transformed[key] = transformLocationObjects(transformed[key]);
    }
  });
  
  return transformed;
};

// Authentication API
export const authAPI = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  getProfile: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
  verifyToken: () => apiClient.post('/auth/verify-token')
};

// User Profile API
export const userAPI = {
  getProfile: () => apiClient.get('/profile'),
  updateProfile: (data) => apiClient.put('/profile', data),
  deleteAccount: () => apiClient.delete('/profile')
};

// Assessment API
export const assessmentAPI = {
  getStatus: () => apiClient.get('/assessments/status'),
  submitPersonality: (data) => apiClient.post('/assessments/personality', data),
  submitSkills: (data) => apiClient.post('/assessments/skills', data),
  submitInterests: (data) => apiClient.post('/assessments/interests', data),
  getRecommendations: () => apiClient.get('/assessments/recommendations')
};

// Learning API
export const learningAPI = {
  getSkillGapAnalysis: () => apiClient.get('/learning/skill-gap-analysis'),
  getLearningPath: () => apiClient.get('/learning/learning-path'),
  updateSkillProgress: (data) => apiClient.post('/learning/update-skill-progress', data),
  getLearningResources: (skill) => apiClient.get(`/learning/learning-resources/${skill}`)
};

// Jobs API
export const jobsAPI = {
  search: (params) => apiClient.get('/jobs/search', { params }),
  getMarketInsights: () => apiClient.get('/jobs/market-insights'),
  saveJob: (jobData) => apiClient.post('/jobs/save', jobData),
  getMarketSignals: () => apiClient.get('/jobs/market-signals')
};

// Gamification API
export const gamificationAPI = {
  getProgress: () => apiClient.get('/gamification/progress'),
  awardPoints: (data) => apiClient.post('/gamification/award-points', data),
  awardBadge: (data) => apiClient.post('/gamification/award-badge', data),
  getLeaderboard: (type = 'weekly') => apiClient.get(`/gamification/leaderboard?type=${type}`),
  getAchievements: () => apiClient.get('/gamification/achievements')
};

// Social API
export const socialAPI = {
  getFeed: () => apiClient.get('/social/feed'),
  getConnections: () => apiClient.get('/social/connections'),
  connect: (userId) => apiClient.post('/social/connect', { userId }),
  searchUsers: (query) => apiClient.get(`/social/search?q=${query}`)
};

// Forum API
export const forumAPI = {
  getCategories: () => apiClient.get('/forum/categories'),
  createPost: (data) => apiClient.post('/forum/posts', data),
  getPosts: (params) => apiClient.get('/forum/posts', { params }),
  likePost: (postId) => apiClient.post(`/forum/posts/${postId}/like`),
  getPost: (postId) => apiClient.get(`/forum/posts/${postId}`)
};

// Success Stories API
export const successStoriesAPI = {
  create: (data) => apiClient.post('/success-stories', data),
  getAll: (params) => apiClient.get('/success-stories', { params }),
  getFeatured: () => apiClient.get('/success-stories/featured')
};

// Notifications API
export const notificationsAPI = {
  getAll: () => apiClient.get('/notifications'),
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (notificationId) => apiClient.post(`/notifications/${notificationId}/read`)
};

// Health check function
export const healthCheck = async () => {
  try {
    const response = await apiClient.get('/health');
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || 'Health check failed' 
    };
  }
};

export default apiClient;