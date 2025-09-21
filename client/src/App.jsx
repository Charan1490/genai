import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import OnboardingComplete from './pages/OnboardingComplete';
import Dashboard from './pages/Dashboard';
import Careers from './pages/Careers';
import Assessment from './pages/Assessment';
import Profile from './pages/Profile';
import LearningDashboard from './pages/LearningDashboard';
import Forum from './pages/Forum';
import SuccessStories from './pages/SuccessStories';
import GamificationDashboard from './pages/GamificationDashboard';
import SocialFeed from './components/social/SocialFeed';
import IntegrationTest from './pages/IntegrationTest';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/onboarding-complete" element={<OnboardingComplete />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/learning" element={<LearningDashboard />} />
              <Route path="/gamification" element={<GamificationDashboard />} />
              <Route path="/social" element={<SocialFeed />} />
              <Route path="/forum" element={<Forum />} />
              <Route path="/success-stories" element={<SuccessStories />} />
              <Route path="/test-integration" element={<IntegrationTest />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
