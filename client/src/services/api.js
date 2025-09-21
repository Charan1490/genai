import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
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
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  verifyToken: () => api.post('/auth/verify-token')
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getStats: () => api.get('/users/stats'),
  deactivateAccount: () => api.delete('/users/account')
};

export const careerAPI = {
  getCareers: () => api.get('/careers'),
  getCareerDetails: (id) => api.get(`/careers/${id}`),
  searchCareers: (query) => api.get(`/careers/search/${query}`)
};

export const assessmentAPI = {
  getPersonalityQuestions: () => api.get('/assessments/questions/personality'),
  submitPersonalityAssessment: (data) => api.post('/assessments/personality', data),
  submitSkillsAssessment: (data) => api.post('/assessments/skills', data),
  getAssessmentHistory: () => api.get('/assessments/history')
};

// Health check function
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || 'Health check failed' 
    };
  }
};

export default api;