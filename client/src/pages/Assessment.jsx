import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assessmentAPI } from '../services/apiClient';
import { 
  Brain, 
  Target, 
  Heart, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Star,
  Award,
  TrendingUp,
  BookOpen,
  Users,
  Lightbulb,
  BarChart
} from 'lucide-react';

const Assessment = () => {
  const [currentSection, setCurrentSection] = useState('overview');
  const [assessmentStatus, setAssessmentStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Assessment answers state
  const [personalityAnswers, setPersonalityAnswers] = useState([]);
  const [skillsAnswers, setSkillsAnswers] = useState({});
  const [interestsAnswers, setInterestsAnswers] = useState({});
  
  const [careerRecommendations, setCareerRecommendations] = useState([]);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAssessmentStatus();
  }, []);

  const fetchAssessmentStatus = async () => {
    try {
      const response = await assessmentAPI.getStatus();
      setAssessmentStatus(response.data);
      
      // If all assessments are complete, fetch recommendations
      if (response.data.personalityCompleted &&
          response.data.skillsCompleted &&
          response.data.interestsCompleted) {
        fetchCareerRecommendations();
      }
    } catch (error) {
      console.error('Error fetching assessment status:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCareerRecommendations = async () => {
    try {
      const response = await assessmentAPI.getRecommendations();
      setCareerRecommendations(response.data.recommendations);
    } catch (error) {
      console.error('Error fetching career recommendations:', error);
    }
  };

  const submitPersonalityAssessment = async () => {
    setSubmitting(true);
    try {
      const response = await assessmentAPI.submitPersonality({
        answers: personalityAnswers
      });
      
      setAssessmentStatus(prev => ({
        ...prev,
        personalityCompleted: true
      }));
      
      setCurrentSection('skills');
    } catch (error) {
      console.error('Error submitting personality assessment:', error);
      alert('Failed to submit assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitSkillsAssessment = async () => {
    setSubmitting(true);
    try {
      // Convert skills answers object to array format expected by backend
      const answersArray = Object.entries(skillsAnswers).map(([skill, score]) => {
        const question = skillsQuestions.find(q => q.skill === skill);
        return {
          category: question.category,
          skill: skill,
          score: score
        };
      });

      const response = await assessmentAPI.submitSkills({
        answers: answersArray
      });
      
      setAssessmentStatus(prev => ({
        ...prev,
        skillsCompleted: true
      }));
      
      setCurrentSection('interests');
    } catch (error) {
      console.error('Error submitting skills assessment:', error);
      alert('Failed to submit assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitInterestsAssessment = async () => {
    setSubmitting(true);
    try {
      // Convert interests answers object to array format expected by backend
      const answersArray = Object.entries(interestsAnswers).map(([interest, score]) => ({
        interest: interest,
        score: score
      }));

      const response = await assessmentAPI.submitInterests({
        answers: answersArray
      });
      
      setAssessmentStatus(prev => ({
        ...prev,
        interestsCompleted: true
      }));
      
      if (response.data.careerRecommendations) {
        setCareerRecommendations(response.data.careerRecommendations);
      }
      
      setCurrentSection('results');
    } catch (error) {
      console.error('Error submitting interests assessment:', error);
      alert('Failed to submit assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const personalityQuestions = [
    { id: 1, text: "I enjoy exploring new ideas and concepts", trait: "openness" },
    { id: 2, text: "I like to think about complex problems", trait: "openness" },
    { id: 3, text: "I appreciate art and beauty", trait: "openness" },
    { id: 4, text: "I have a vivid imagination", trait: "openness" },
    { id: 5, text: "I enjoy creative activities", trait: "openness" },
    { id: 6, text: "I am always prepared", trait: "conscientiousness" },
    { id: 7, text: "I pay attention to details", trait: "conscientiousness" },
    { id: 8, text: "I get tasks done right away", trait: "conscientiousness" },
    { id: 9, text: "I follow a schedule", trait: "conscientiousness" },
    { id: 10, text: "I am organized", trait: "conscientiousness" },
    { id: 11, text: "I am the life of the party", trait: "extraversion" },
    { id: 12, text: "I talk to a lot of different people", trait: "extraversion" },
    { id: 13, text: "I feel comfortable around people", trait: "extraversion" },
    { id: 14, text: "I start conversations", trait: "extraversion" },
    { id: 15, text: "I like to be the center of attention", trait: "extraversion" },
    { id: 16, text: "I am interested in people", trait: "agreeableness" },
    { id: 17, text: "I sympathize with others' feelings", trait: "agreeableness" },
    { id: 18, text: "I have a soft heart", trait: "agreeableness" },
    { id: 19, text: "I take time out for others", trait: "agreeableness" },
    { id: 20, text: "I feel others' emotions", trait: "agreeableness" }
  ];

  const skillsQuestions = [
    { category: "technical", skill: "programming", text: "How comfortable are you with programming/coding?" },
    { category: "technical", skill: "dataAnalysis", text: "How well can you analyze and interpret data?" },
    { category: "technical", skill: "design", text: "How skilled are you at visual design and creativity?" },
    { category: "technical", skill: "writing", text: "How strong are your writing and communication skills?" },
    { category: "technical", skill: "mathematics", text: "How comfortable are you with mathematical concepts?" },
    { category: "technical", skill: "science", text: "How strong is your scientific knowledge and reasoning?" },
    { category: "cognitive", skill: "problemSolving", text: "How well do you solve complex problems?" },
    { category: "cognitive", skill: "criticalThinking", text: "How effectively do you analyze situations critically?" },
    { category: "cognitive", skill: "creativity", text: "How creative and innovative are you?" },
    { category: "cognitive", skill: "communication", text: "How effectively do you communicate with others?" },
    { category: "cognitive", skill: "leadership", text: "How comfortable are you in leadership roles?" },
    { category: "cognitive", skill: "teamwork", text: "How well do you work in teams?" }
  ];

  const interestsQuestions = [
    { interest: "technology", text: "Technology and Innovation" },
    { interest: "business", text: "Business and Entrepreneurship" },
    { interest: "arts", text: "Arts and Creative Expression" },
    { interest: "science", text: "Science and Research" },
    { interest: "healthcare", text: "Healthcare and Medicine" },
    { interest: "education", text: "Education and Teaching" },
    { interest: "social", text: "Social Work and Community Service" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Discover Your Perfect Career Path
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Take our comprehensive assessment to understand your personality, skills, and interests. 
          Get personalized career recommendations powered by AI.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="card text-center">
          <div className="flex justify-center mb-4">
            <Brain className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Personality Assessment</h3>
          <p className="text-gray-600 mb-4">
            Understand your personality traits using the Big Five model
          </p>
          <div className="flex items-center justify-center">
            {assessmentStatus?.assessmentStatus?.personalityCompleted ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
            )}
            <span className="ml-2 text-sm text-gray-600">
              {assessmentStatus?.assessmentStatus?.personalityCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>

        <div className="card text-center">
          <div className="flex justify-center mb-4">
            <Target className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Skills Assessment</h3>
          <p className="text-gray-600 mb-4">
            Evaluate your technical and cognitive abilities
          </p>
          <div className="flex items-center justify-center">
            {assessmentStatus?.assessmentStatus?.skillsCompleted ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
            )}
            <span className="ml-2 text-sm text-gray-600">
              {assessmentStatus?.assessmentStatus?.skillsCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>

        <div className="card text-center">
          <div className="flex justify-center mb-4">
            <Heart className="w-12 h-12 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Interests Assessment</h3>
          <p className="text-gray-600 mb-4">
            Discover what truly motivates and excites you
          </p>
          <div className="flex items-center justify-center">
            {assessmentStatus?.assessmentStatus?.interestsCompleted ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <div className="w-6 h-6 border-2 border-gray-300 rounded-full"></div>
            )}
            <span className="ml-2 text-sm text-gray-600">
              {assessmentStatus?.assessmentStatus?.interestsCompleted ? 'Completed' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="text-center">
        {careerRecommendations.length > 0 ? (
          <button
            onClick={() => setCurrentSection('results')}
            className="btn btn-primary text-lg px-8 py-3"
          >
            View Your Career Recommendations
          </button>
        ) : (
          <button
            onClick={() => {
              if (!assessmentStatus?.assessmentStatus?.personalityCompleted) {
                setCurrentSection('personality');
              } else if (!assessmentStatus?.assessmentStatus?.skillsCompleted) {
                setCurrentSection('skills');
              } else if (!assessmentStatus?.assessmentStatus?.interestsCompleted) {
                setCurrentSection('interests');
              }
            }}
            className="btn btn-primary text-lg px-8 py-3"
          >
            {assessmentStatus?.assessmentStatus?.personalityCompleted && 
             assessmentStatus?.assessmentStatus?.skillsCompleted && 
             assessmentStatus?.assessmentStatus?.interestsCompleted 
             ? 'Generate Recommendations' : 'Start Assessment'}
          </button>
        )}
      </div>
    </div>
  );

  const renderPersonalityAssessment = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <button
            onClick={() => setCurrentSection('overview')}
            className="btn btn-outline mr-4"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Personality Assessment</h2>
            <p className="text-gray-600">Rate how much each statement describes you</p>
          </div>
        </div>
        
        <div className="bg-gray-200 h-2 rounded-full">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(personalityAnswers.filter(a => a.score).length / personalityQuestions.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {personalityAnswers.filter(a => a.score).length} of {personalityQuestions.length} questions answered
        </p>
      </div>

      <div className="space-y-6">
        {personalityQuestions.map((question) => {
          const existingAnswer = personalityAnswers.find(a => a.questionId === question.id);
          
          return (
            <div key={question.id} className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {question.text}
              </h3>
              
              <div className="flex flex-wrap gap-2">
                {[
                  { value: 1, label: 'Strongly Disagree' },
                  { value: 2, label: 'Disagree' },
                  { value: 3, label: 'Neutral' },
                  { value: 4, label: 'Agree' },
                  { value: 5, label: 'Strongly Agree' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      const newAnswers = personalityAnswers.filter(a => a.questionId !== question.id);
                      newAnswers.push({
                        questionId: question.id,
                        trait: question.trait,
                        score: option.value
                      });
                      setPersonalityAnswers(newAnswers);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      existingAnswer?.score === option.value
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={submitPersonalityAssessment}
          disabled={personalityAnswers.length < personalityQuestions.length || submitting}
          className="btn btn-primary"
        >
          {submitting ? 'Submitting...' : 'Continue to Skills Assessment'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );

  const renderSkillsAssessment = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <button
            onClick={() => setCurrentSection(assessmentStatus?.assessmentStatus?.personalityCompleted ? 'overview' : 'personality')}
            className="btn btn-outline mr-4"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Skills Assessment</h2>
            <p className="text-gray-600">Rate your proficiency in different skills</p>
          </div>
        </div>
        
        <div className="bg-gray-200 h-2 rounded-full">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(Object.keys(skillsAnswers).length / skillsQuestions.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {Object.keys(skillsAnswers).length} of {skillsQuestions.length} skills rated
        </p>
      </div>

      <div className="space-y-8">
        {['technical', 'cognitive'].map((category) => (
          <div key={category} className="card">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 capitalize">
              {category} Skills
            </h3>
            
            <div className="space-y-6">
              {skillsQuestions.filter(q => q.category === category).map((question) => (
                <div key={question.skill}>
                  <h4 className="text-lg font-medium text-gray-900 mb-3">
                    {question.text}
                  </h4>
                  
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600 min-w-[80px]">Beginner</span>
                    <div className="flex-1">
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={skillsAnswers[question.skill] || 1}
                        onChange={(e) => {
                          setSkillsAnswers(prev => ({
                            ...prev,
                            [question.skill]: parseInt(e.target.value)
                          }));
                        }}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                    <span className="text-sm text-gray-600 min-w-[60px]">Expert</span>
                    <div className="min-w-[60px] text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-primary-100 text-primary-800 rounded-full text-sm font-medium">
                        {skillsAnswers[question.skill] || 1}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={submitSkillsAssessment}
          disabled={Object.keys(skillsAnswers).length < skillsQuestions.length || submitting}
          className="btn btn-primary"
        >
          {submitting ? 'Submitting...' : 'Continue to Interests Assessment'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );

  const renderInterestsAssessment = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <button
            onClick={() => setCurrentSection('skills')}
            className="btn btn-outline mr-4"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Interests Assessment</h2>
            <p className="text-gray-600">Rate your interest in different career areas</p>
          </div>
        </div>
        
        <div className="bg-gray-200 h-2 rounded-full">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(Object.keys(interestsAnswers).length / interestsQuestions.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {Object.keys(interestsAnswers).length} of {interestsQuestions.length} interests rated
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {interestsQuestions.map((question) => (
          <div key={question.interest} className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {question.text}
            </h3>
            
            <div className="space-y-3">
              {[
                { value: 1, label: 'Not Interested', color: 'bg-red-100 text-red-800' },
                { value: 2, label: 'Slightly Interested', color: 'bg-orange-100 text-orange-800' },
                { value: 3, label: 'Moderately Interested', color: 'bg-yellow-100 text-yellow-800' },
                { value: 4, label: 'Very Interested', color: 'bg-blue-100 text-blue-800' },
                { value: 5, label: 'Extremely Interested', color: 'bg-green-100 text-green-800' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setInterestsAnswers(prev => ({
                      ...prev,
                      [question.interest]: option.value
                    }));
                  }}
                  className={`w-full p-3 text-left rounded-lg border-2 transition-all ${
                    interestsAnswers[question.interest] === option.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option.label}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}>
                      {option.value}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={submitInterestsAssessment}
          disabled={Object.keys(interestsAnswers).length < interestsQuestions.length || submitting}
          className="btn btn-primary"
        >
          {submitting ? 'Generating Recommendations...' : 'Get Career Recommendations'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );

  const renderResults = () => (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Career Recommendations</h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Based on your personality, skills, and interests, here are careers that match your profile
        </p>
      </div>

      {/* Assessment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="card text-center">
          <Brain className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Personality Profile</h3>
          {assessmentStatus?.skillsAssessment?.personality && (
            <div className="space-y-2">
              {Object.entries(assessmentStatus.skillsAssessment.personality).map(([trait, score]) => (
                <div key={trait} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 capitalize">{trait}:</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-primary-600 h-2 rounded-full" 
                        style={{ width: `${(score / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{score.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card text-center">
          <Target className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Top Skills</h3>
          {assessmentStatus?.skillsAssessment?.technical && (
            <div className="space-y-2">
              {Object.entries({
                ...assessmentStatus.skillsAssessment.technical,
                ...assessmentStatus.skillsAssessment.cognitive
              })
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([skill, score]) => (
                <div key={skill} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 capitalize">{skill}:</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(score / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{score}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card text-center">
          <Heart className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Top Interests</h3>
          {assessmentStatus?.skillsAssessment?.interests && (
            <div className="space-y-2">
              {Object.entries(assessmentStatus.skillsAssessment.interests)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([interest, score]) => (
                <div key={interest} className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 capitalize">{interest}:</span>
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(score / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{score}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Career Recommendations */}
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Recommended Careers</h3>
        
        {careerRecommendations.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {careerRecommendations.map((career, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-xl font-semibold text-gray-900">{career.title}</h4>
                    <p className="text-gray-600">{career.category}</p>
                  </div>
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-yellow-500 mr-1" />
                    <span className="font-medium">{career.matchScore}%</span>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-4">{career.description}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-600 mr-2" />
                    <span className="text-sm text-gray-600">Growth: {career.jobGrowth}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Award className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-sm text-gray-600">Salary: {career.salaryRange}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <BookOpen className="w-4 h-4 text-purple-600 mr-2" />
                    <span className="text-sm text-gray-600">Education: {career.educationRequired}</span>
                  </div>
                  
                  {career.requiredSkills && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-900 mb-2">Key Skills:</h5>
                      <div className="flex flex-wrap gap-1">
                        {career.requiredSkills.slice(0, 6).map((skill, i) => (
                          <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BarChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No recommendations available yet</h3>
            <p className="text-gray-600 mb-4">Complete all assessments to get personalized career recommendations</p>
            <button
              onClick={() => setCurrentSection('overview')}
              className="btn btn-primary"
            >
              Go to Assessment Overview
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-12 text-center">
        <button
          onClick={() => setCurrentSection('overview')}
          className="btn btn-outline mr-4"
        >
          Back to Overview
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="btn btn-primary"
        >
          Continue to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {currentSection === 'overview' && renderOverview()}
      {currentSection === 'personality' && renderPersonalityAssessment()}
      {currentSection === 'skills' && renderSkillsAssessment()}
      {currentSection === 'interests' && renderInterestsAssessment()}
      {currentSection === 'results' && renderResults()}
    </div>
  );
};

export default Assessment;