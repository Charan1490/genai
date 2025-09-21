import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  BarChart3,
  ExternalLink,
  RefreshCw,
  ChevronRight,
  User,
  Brain
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { learningAPI } from '../services/apiClient';

const LearningDashboard = () => {
  const { isAuthenticated } = useAuth();
  const [learningData, setLearningData] = useState(null);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchLearningData();
      fetchSkillGapAnalysis();
    }
  }, [isAuthenticated]);

  const fetchLearningData = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await learningAPI.getLearningPath();
      setLearningData(response.data);
      
      if (response.data.learningPathway && response.data.learningPathway.length > 0) {
        const careers = [...new Set(response.data.learningPathway.map(p => p.careerTitle))];
        setSelectedCareer(careers[0]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch learning data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSkillGapAnalysis = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await learningAPI.getSkillGapAnalysis();
      setSkillGapAnalysis(response.data);
    } catch (err) {
      console.error('Failed to fetch skill gap analysis:', err);
    }
  };

  const updateSkillProgress = async (skill, careerTitle, progress) => {
    try {
      setUpdating(true);
      await learningAPI.updateSkillProgress({
        skill,
        careerTitle,
        progress
      });
      
      await fetchLearningData();
    } catch (err) {
      console.error('Failed to update progress:', err);
    } finally {
      setUpdating(false);
    }
  };

  const regeneratePathway = async () => {
    try {
      setUpdating(true);
      await learningAPI.updateSkillProgress({ regenerate: true });
      await fetchLearningData();
    } catch (err) {
      console.error('Failed to regenerate pathway:', err);
    } finally {
      setUpdating(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-800 bg-red-100 border-red-300';
      case 'Medium': return 'text-yellow-800 bg-yellow-100 border-yellow-300';
      case 'Low': return 'text-green-800 bg-green-100 border-green-300';
      default: return 'text-gray-800 bg-gray-100 border-gray-300';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-600';
    if (progress >= 50) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-800 font-medium">Loading your learning pathway...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-xl shadow-lg border border-red-300 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ExternalLink className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Unable to Load Learning Data</h3>
            <p className="text-gray-700 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const careers = [...new Set(learningData?.learningPathway?.map(p => p.careerTitle) || [])];
  const selectedCareerPath = learningData?.learningPathway?.filter(p => p.careerTitle === selectedCareer) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Better Light Mode Design */}
      <div className="bg-white border-b-2 border-gray-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mr-4 shadow-md">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Learning Dashboard</h1>
                  <p className="text-gray-700 mt-1">Your personalized pathway to career success</p>
                </div>
              </div>
            </div>
            <button
              onClick={regeneratePathway}
              disabled={updating}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 shadow-md"
            >
              <RefreshCw className={`w-5 h-5 mr-2 ${updating ? 'animate-spin' : ''}`} />
              {updating ? 'Regenerating...' : 'Regenerate Pathway'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Enhanced Overview Stats with Better Contrast */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-blue-300">
                <Target className="w-6 h-6 text-blue-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-700">Total Skills</p>
                <p className="text-2xl font-bold text-gray-900">{learningData?.learningPathway?.length || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center border-2 border-red-300">
                <TrendingUp className="w-6 h-6 text-red-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-700">High Priority</p>
                <p className="text-2xl font-bold text-gray-900">{learningData?.highPrioritySkills || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center border-2 border-green-300">
                <BarChart3 className="w-6 h-6 text-green-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-700">Avg Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(learningData?.averageProgress || 0)}%
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center border-2 border-purple-300">
                <BookOpen className="w-6 h-6 text-purple-700" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-700">Career Paths</p>
                <p className="text-2xl font-bold text-gray-900">{careers.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Career Selection with Enhanced Visibility */}
        {careers.length > 0 && (
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-blue-600" />
              Select Career Path
            </h2>
            <div className="flex flex-wrap gap-3">
              {careers.map((career) => (
                <button
                  key={career}
                  onClick={() => setSelectedCareer(career)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 border-2 ${
                    selectedCareer === career
                      ? 'bg-blue-600 text-white shadow-lg transform scale-105 border-blue-700'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200 hover:text-gray-900 border-gray-400 shadow-sm'
                  }`}
                >
                  {career}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Skill Gap Analysis with Better Light Mode Design */}
        {skillGapAnalysis && skillGapAnalysis.skillGapAnalysis && (
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
              Skill Gap Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skillGapAnalysis.skillGapAnalysis.map((analysis, index) => (
                <div key={index} className="border-2 border-gray-300 rounded-lg p-6 hover:shadow-md transition-shadow bg-gray-50">
                  <h3 className="font-semibold text-gray-900 mb-4 text-lg">{analysis.careerTitle}</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-800 font-medium">Total Gaps:</span>
                      <span className="font-bold text-gray-900 bg-blue-100 px-2 py-1 rounded border">{analysis.totalGaps || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-800 font-medium">High Priority:</span>
                      <span className="font-bold text-red-700 bg-red-100 px-2 py-1 rounded border">{analysis.highPriorityGaps || 0}</span>
                    </div>
                    
                    {analysis.gaps && analysis.gaps.length > 0 && (
                      <div className="mt-4 pt-4 border-t-2 border-gray-300">
                        <h4 className="text-sm font-semibold text-gray-800 mb-2">Top Skill Gaps:</h4>
                        <div className="space-y-2">
                          {analysis.gaps.slice(0, 3).map((gap, gapIndex) => (
                            <div key={gapIndex} className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 font-medium">{gap.skill}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getPriorityColor(gap.priority)}`}>
                                {gap.priority}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Learning Pathway with Enhanced Light Mode */}
        {selectedCareerPath.length > 0 && (
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-green-600" />
              Learning Pathway: {selectedCareer}
            </h2>
            
            <div className="space-y-6">
              {selectedCareerPath.map((pathItem, index) => (
                <div key={index} className="border-2 border-gray-300 rounded-xl p-6 hover:shadow-md transition-shadow bg-gray-50">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
                    <div className="mb-4 md:mb-0">
                      <h3 className="text-xl font-semibold text-gray-900 mb-3">{pathItem.skill}</h3>
                      <div className="flex flex-wrap gap-2 text-sm">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full border-2 border-blue-300 font-semibold">
                          Current: {pathItem.currentLevel}%
                        </span>
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full border-2 border-green-300 font-semibold">
                          Target: {pathItem.targetLevel}%
                        </span>
                        {pathItem.estimatedHours && (
                          <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full border-2 border-purple-300 font-semibold">
                            {pathItem.estimatedHours}h estimated
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold border-2 ${getPriorityColor(pathItem.priority)}`}>
                      {pathItem.priority} Priority
                    </span>
                  </div>

                  {/* Enhanced Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-gray-800">Current Progress</span>
                      <span className="text-sm font-bold text-gray-900 bg-gray-200 px-2 py-1 rounded border">{pathItem.currentLevel}%</span>
                    </div>
                    <div className="w-full bg-gray-300 rounded-full h-4 border-2 border-gray-400">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${getProgressColor(pathItem.currentLevel)}`}
                        style={{ width: `${pathItem.currentLevel}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Learning Resources */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Recommended Resources
                    </h4>
                    <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                      <p className="text-gray-800 text-sm mb-3 font-medium">
                        Get personalized learning resources by exploring the skill below:
                      </p>
                      <button
                        onClick={async () => {
                          try {
                            const response = await learningAPI.getLearningResources(pathItem.skill);
                            alert(`Found ${response.data.totalFound || 0} resources for ${pathItem.skill}`);
                          } catch (error) {
                            alert(`Error loading resources for ${pathItem.skill}`);
                          }
                        }}
                        className="inline-flex items-center text-blue-800 hover:text-blue-900 text-sm font-semibold bg-white px-3 py-2 rounded-md border-2 border-blue-400 hover:bg-blue-100 transition-colors shadow-sm"
                      >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Find Learning Resources
                      </button>
                    </div>
                  </div>

                  {/* Manual Progress Update */}
                  <div className="pt-4 border-t-2 border-gray-300">
                    <div className="flex items-center space-x-4">
                      <label className="text-sm font-semibold text-gray-800 flex items-center">
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Update Progress:
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={pathItem.currentLevel}
                        onChange={(e) => updateSkillProgress(
                          pathItem.skill,
                          pathItem.careerTitle,
                          parseInt(e.target.value)
                        )}
                        className="flex-1 h-3 bg-gray-300 rounded-lg appearance-none cursor-pointer border-2 border-gray-400"
                        disabled={updating}
                      />
                      <span className="text-sm font-bold text-gray-900 w-12 bg-gray-200 px-2 py-1 rounded border">
                        {pathItem.currentLevel}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State with Better Visibility */}
        {selectedCareerPath.length === 0 && learningData && (
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-8 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-blue-300">
              <BookOpen className="w-10 h-10 text-blue-700" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">No Learning Path Available</h3>
            <p className="text-gray-700 mb-6 max-w-md mx-auto font-medium">
              Complete your assessments to generate a personalized learning pathway tailored to your career goals.
            </p>
            <button
              onClick={() => window.location.href = '/assessment'}
              className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-md"
            >
              <User className="w-5 h-5 mr-2" />
              Take Assessment
              <ChevronRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        )}

        {/* No Data State with Enhanced Design */}
        {!learningData && !loading && (
          <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 p-8 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-gray-400">
              <Brain className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">No Learning Data Available</h3>
            <p className="text-gray-700 mb-6 max-w-md mx-auto font-medium">
              Get started by taking our assessment to create your personalized learning journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.href = '/assessment'}
                className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-md"
              >
                <User className="w-5 h-5 mr-2" />
                Take Assessment
              </button>
              <button
                onClick={regeneratePathway}
                disabled={updating}
                className="inline-flex items-center bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors font-semibold border-2 border-gray-400 shadow-sm"
              >
                <RefreshCw className={`w-5 h-5 mr-2 ${updating ? 'animate-spin' : ''}`} />
                Generate Pathway
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningDashboard;
