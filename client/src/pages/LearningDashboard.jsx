import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  Play,
  BarChart3,
  Star,
  ExternalLink,
  RefreshCw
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
      
      // Set first career as default selection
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

  const updateSkillProgress = async (skill, careerTitle, progress, resourceUrl = null) => {
    try {
      setUpdating(true);
      await learningAPI.updateSkillProgress({
        skill,
        careerTitle,
        progress,
        resourceUrl
      });
      
      // Refresh learning data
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
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      </div>
    );
  }

  const careers = [...new Set(learningData?.learningPathway?.map(p => p.careerTitle) || [])];
  const selectedCareerPath = learningData?.learningPathway?.filter(p => p.careerTitle === selectedCareer) || [];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Learning Dashboard</h1>
            <p className="text-gray-600 mt-2">Your personalized learning pathway to career success</p>
          </div>
          <button
            onClick={regeneratePathway}
            disabled={updating}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${updating ? 'animate-spin' : ''}`} />
            <span>Regenerate Pathway</span>
          </button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-600">Total Skills</p>
                <p className="text-2xl font-bold text-blue-900">{learningData?.totalSkills || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-red-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-red-600">High Priority</p>
                <p className="text-2xl font-bold text-red-900">{learningData?.highPrioritySkills || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-green-600">Avg Progress</p>
                <p className="text-2xl font-bold text-green-900">
                  {Math.round(learningData?.averageProgress || 0)}%
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-purple-600">Careers</p>
                <p className="text-2xl font-bold text-purple-900">{careers.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Career Selection */}
      {careers.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Career Path</h2>
          <div className="flex flex-wrap gap-2">
            {careers.map((career) => (
              <button
                key={career}
                onClick={() => setSelectedCareer(career)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCareer === career
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {career}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Skill Gap Analysis */}
      {skillGapAnalysis && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Skill Gap Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(skillGapAnalysis.skillGapAnalysis || []).map((analysis, index) => (
              <div key={index} className="border rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{analysis.careerTitle}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Fit Score:</span>
                    <span className="font-medium">{analysis.fitScore}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Gaps:</span>
                    <span className="font-medium">{analysis.totalGaps}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>High Priority:</span>
                    <span className="font-medium text-red-600">{analysis.highPriorityGaps}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Learning Pathway */}
      {selectedCareerPath.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Learning Pathway: {selectedCareer}
          </h2>
          
          <div className="space-y-6">
            {(selectedCareerPath || []).map((pathItem, index) => (
              <div key={index} className="border rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{pathItem.skill}</h3>
                    <p className="text-sm text-gray-600">
                      Level: {pathItem.level} | Current: {pathItem.currentLevel}% | Target: {pathItem.targetLevel}%
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(pathItem.priority)}`}>
                    {pathItem.priority} Priority
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{pathItem.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getProgressColor(pathItem.progress)}`}
                      style={{ width: `${pathItem.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Learning Resources */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Learning Resources</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(pathItem.resourceLinks || []).map((resource, resourceIndex) => (
                      <div
                        key={resourceIndex}
                        className={`border rounded-lg p-3 ${resource.completed ? 'bg-green-50 border-green-200' : 'bg-gray-50'}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-medium text-sm text-gray-900 line-clamp-2">
                            {resource.title}
                          </h5>
                          {resource.completed ? (
                            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 ml-2" />
                          ) : (
                            <Play className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
                          )}
                        </div>
                        
                        <div className="text-xs text-gray-600 mb-2">
                          <span className="font-medium">{resource.platform}</span> • {resource.duration}
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-xs flex items-center"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Open Resource
                          </a>
                          
                          {!resource.completed && (
                            <button
                              onClick={() => updateSkillProgress(
                                pathItem.skill,
                                pathItem.careerTitle,
                                Math.min(pathItem.progress + 20, 100),
                                resource.url
                              )}
                              disabled={updating}
                              className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Manual Progress Update */}
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center space-x-4">
                    <label className="text-sm font-medium text-gray-700">Update Progress:</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={pathItem.progress}
                      onChange={(e) => updateSkillProgress(
                        pathItem.skill,
                        pathItem.careerTitle,
                        parseInt(e.target.value)
                      )}
                      className="flex-1"
                      disabled={updating}
                    />
                    <span className="text-sm font-medium text-gray-700 w-12">
                      {pathItem.progress}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedCareerPath.length === 0 && learningData && (
        <div className="bg-white rounded-lg shadow-lg p-6 text-center">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Learning Path Available</h3>
          <p className="text-gray-600 mb-4">
            Complete your assessments to generate a personalized learning pathway.
          </p>
          <button
            onClick={() => window.location.href = '/assessment'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Take Assessment
          </button>
        </div>
      )}
    </div>
  );
};

export default LearningDashboard;