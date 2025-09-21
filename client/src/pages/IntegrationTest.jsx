import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  userAPI, 
  assessmentAPI, 
  jobsAPI, 
  gamificationAPI, 
  learningAPI,
  notificationsAPI 
} from '../services/apiClient';

const IntegrationTest = () => {
  const { isAuthenticated, user } = useAuth();
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(false);

  const runAPITest = async (name, apiCall) => {
    try {
      const result = await apiCall();
      setTestResults(prev => ({
        ...prev,
        [name]: { success: true, data: result.data, error: null }
      }));
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [name]: { success: false, data: null, error: error.response?.data?.message || error.message }
      }));
    }
  };

  const runAllTests = async () => {
    if (!isAuthenticated) {
      alert('Please login first to run API tests');
      return;
    }

    setLoading(true);
    setTestResults({});

    // Test all critical APIs
    await Promise.all([
      runAPITest('Profile', () => userAPI.getProfile()),
      runAPITest('Assessment Status', () => assessmentAPI.getStatus()),
      runAPITest('Gamification Progress', () => gamificationAPI.getProgress()),
      runAPITest('Market Insights', () => jobsAPI.getMarketInsights()),
      runAPITest('Market Signals', () => jobsAPI.getMarketSignals()),
      runAPITest('Job Search', () => jobsAPI.search({ query: 'software', location: 'bangalore' })),
      runAPITest('Learning Path', () => learningAPI.getLearningPath()),
      runAPITest('Unread Notifications', () => notificationsAPI.getUnreadCount()),
    ]);

    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">Frontend-Backend Integration Test</h1>
        
        <div className="mb-6">
          <p className="mb-2">
            <strong>Authentication Status:</strong> 
            <span className={`ml-2 px-2 py-1 rounded ${isAuthenticated ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
            </span>
          </p>
          {user && (
            <p><strong>User:</strong> {user.name} ({user.email})</p>
          )}
        </div>

        <button 
          onClick={runAllTests}
          disabled={loading || !isAuthenticated}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 mb-6"
        >
          {loading ? 'Running Tests...' : 'Run API Integration Tests'}
        </button>

        <div className="space-y-4">
          {Object.entries(testResults).map(([testName, result]) => (
            <div key={testName} className="border rounded p-4">
              <div className="flex items-center mb-2">
                <h3 className="font-semibold mr-2">{testName}</h3>
                <span className={`px-2 py-1 rounded text-sm ${
                  result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {result.success ? 'PASS' : 'FAIL'}
                </span>
              </div>
              
              {result.error && (
                <div className="text-red-600 text-sm mb-2">
                  <strong>Error:</strong> {result.error}
                </div>
              )}
              
              {result.data && (
                <div className="text-sm text-gray-600">
                  <strong>Response:</strong> {JSON.stringify(result.data, null, 2).substring(0, 200)}...
                </div>
              )}
            </div>
          ))}
        </div>

        {Object.keys(testResults).length > 0 && (
          <div className="mt-6 p-4 bg-gray-50 rounded">
            <h3 className="font-semibold mb-2">Test Summary</h3>
            <p>
              <strong>Total Tests:</strong> {Object.keys(testResults).length} | 
              <strong className="text-green-600 ml-2">Passed:</strong> {Object.values(testResults).filter(r => r.success).length} | 
              <strong className="text-red-600 ml-2">Failed:</strong> {Object.values(testResults).filter(r => !r.success).length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IntegrationTest;