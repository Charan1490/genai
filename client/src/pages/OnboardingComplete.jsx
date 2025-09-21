import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Star, Sparkles, ArrowRight } from 'lucide-react';
import { safeRender, safeRenderUserName } from '../utils/safeRender';

const OnboardingComplete = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto w-full">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to CareerAI Navigator!
          </h1>
          
          <p className="text-gray-600 mb-6">
            Your account has been successfully created. We're excited to help you discover your perfect career path.
          </p>
          
          <div className="bg-primary-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center mb-2">
              <Sparkles className="w-5 h-5 text-primary-600 mr-2" />
              <span className="font-semibold text-primary-700">What's Next?</span>
            </div>
            <ul className="text-left text-sm text-primary-700 space-y-2">
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2 flex-shrink-0" />
                Take your personality assessment
              </li>
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2 flex-shrink-0" />
                Explore personalized career recommendations
              </li>
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2 flex-shrink-0" />
                Discover learning paths tailored for you
              </li>
              <li className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 mr-2 flex-shrink-0" />
                Connect with career opportunities
              </li>
            </ul>
          </div>
          
          {user && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Your Profile</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><span className="font-medium">Name:</span> {safeRenderUserName(user)}</p>
                <p><span className="font-medium">Email:</span> {safeRender(user.email)}</p>
                <p><span className="font-medium">Location:</span> {safeRender(user.city)}, {safeRender(user.state)}</p>
                {user.careerInterests && user.careerInterests.length > 0 && (
                  <p><span className="font-medium">Interests:</span> {user.careerInterests.join(', ')}</p>
                )}
              </div>
            </div>
          )}
          
          <button
            onClick={handleContinue}
            className="btn btn-primary w-full mb-4"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            Continue to Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
          
          <p className="text-xs text-gray-500">
            You can always update your profile information later from your dashboard.
          </p>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help getting started?{' '}
            <Link
              to="/help"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              Visit our help center
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OnboardingComplete;