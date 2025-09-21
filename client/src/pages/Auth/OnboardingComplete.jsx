import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  CheckCircle2,
  Brain,
  ArrowRight,
  Trophy,
  Target,
  BookOpen,
  Users,
  Sparkles
} from 'lucide-react';

const OnboardingComplete = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const nextSteps = [
    {
      icon: Target,
      title: 'Complete Profile',
      description: 'Add your personal details and career interests',
      link: '/profile',
      color: 'blue'
    },
    {
      icon: Trophy,
      title: 'Take Assessments',
      description: 'Discover your personality, skills, and interests',
      link: '/assessment',
      color: 'green'
    },
    {
      icon: BookOpen,
      title: 'Explore Learning',
      description: 'Find personalized learning paths and resources',
      link: '/learning',
      color: 'purple'
    },
    {
      icon: Users,
      title: 'Join Community',
      description: 'Connect with peers and mentors in your field',
      link: '/social',
      color: 'yellow'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-600',
      green: 'from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 text-green-600',
      purple: 'from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 text-purple-600',
      yellow: 'from-yellow-50 to-yellow-100 hover:from-yellow-100 hover:to-yellow-200 text-yellow-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-4 -right-4 w-72 h-72 bg-gradient-to-br from-green-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-4 -left-4 w-72 h-72 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        {/* Success Animation */}
        <div className="mb-8">
          <div className="relative mx-auto w-24 h-24 mb-6">
            <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-600 rounded-full animate-pulse"></div>
            <div className="relative w-24 h-24 bg-gradient-to-br from-green-500 to-green-700 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-yellow-800" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to CareerAI Navigator! 🎉
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Hello {user?.firstName || 'there'}! Your account is ready.
          </p>
          <p className="text-gray-500">
            Let's get you started on your personalized career journey.
          </p>
        </div>

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-3 p-4 bg-white/80 backdrop-blur-xl border border-white/20 rounded-2xl shadow-lg">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-700 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-700 bg-clip-text text-transparent">
                CareerAI Navigator
              </h2>
              <p className="text-xs text-gray-500">Your AI-powered career companion</p>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">
            Let's get you started! 🚀
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nextSteps.map((step, index) => (
              <Link
                key={index}
                to={step.link}
                className={`group p-6 bg-gradient-to-br ${getColorClasses(step.color)} rounded-2xl border border-white/20 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform`}>
                    <step.icon className={`w-6 h-6 ${step.color === 'blue' ? 'text-blue-600' : 
                      step.color === 'green' ? 'text-green-600' :
                      step.color === 'purple' ? 'text-purple-600' : 'text-yellow-600'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      {step.title}
                    </h4>
                    <p className="text-gray-600 text-sm mb-3">
                      {step.description}
                    </p>
                    <div className="flex items-center text-gray-700 text-sm font-medium">
                      <span>Get started</span>
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Start Button */}
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="btn btn-lg bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 text-white group"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <p className="text-sm text-gray-500">
            You can always come back to complete these steps later.
          </p>
        </div>

        {/* Stats Preview */}
        <div className="mt-12 grid grid-cols-3 gap-6">
          <div className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20">
            <div className="text-2xl font-bold text-blue-600 mb-1">500+</div>
            <div className="text-sm text-gray-600">Career Paths</div>
          </div>
          <div className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20">
            <div className="text-2xl font-bold text-green-600 mb-1">10K+</div>
            <div className="text-sm text-gray-600">Students</div>
          </div>
          <div className="text-center p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20">
            <div className="text-2xl font-bold text-purple-600 mb-1">95%</div>
            <div className="text-sm text-gray-600">Success Rate</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingComplete;
