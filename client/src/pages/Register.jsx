import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  CheckCircle
} from 'lucide-react';

const Register = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, error, clearError } = useAuth();
  const navigate = useNavigate();

  // Form data state
  const [formData, setFormData] = useState({
    // Step 1: Basic Information
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    
    // Step 2: Personal Details
    dateOfBirth: '',
    gender: '',
    phone: '',
    
    // Step 3: Location
    state: '',
    city: '',
    pincode: '',
    
    // Step 4: Education & Career
    currentEducationLevel: '',
    stream: '',
    institution: '',
    careerInterests: []
  });

  const [validationErrors, setValidationErrors] = useState({});

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry'
  ];

  const careerOptions = [
    'Technology & IT', 'Healthcare & Medicine', 'Engineering', 'Business & Finance',
    'Arts & Design', 'Education & Teaching', 'Law & Legal Services', 'Media & Entertainment',
    'Science & Research', 'Government & Public Service', 'Sports & Fitness',
    'Agriculture & Environment', 'Manufacturing', 'Tourism & Hospitality'
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox' && name === 'careerInterests') {
      setFormData(prev => ({
        ...prev,
        careerInterests: checked 
          ? [...prev.careerInterests, value]
          : prev.careerInterests.filter(interest => interest !== value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    if (error) clearError();
  };

  const validateStep = (step) => {
    const errors = {};
    
    switch (step) {
      case 1:
        if (!formData.firstName.trim()) errors.firstName = 'First name is required';
        if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
          errors.email = 'Please enter a valid email';
        }
        if (!formData.password) errors.password = 'Password is required';
        else if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
        if (formData.password !== formData.confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        }
        break;
        
      case 2:
        if (!formData.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
        if (!formData.gender) errors.gender = 'Please select your gender';
        if (!formData.phone.trim()) errors.phone = 'Phone number is required';
        else if (!/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone)) {
          errors.phone = 'Please enter a valid phone number';
        }
        break;
        
      case 3:
        if (!formData.state) errors.state = 'State is required';
        if (!formData.city.trim()) errors.city = 'City is required';
        if (!formData.pincode.trim()) errors.pincode = 'Pincode is required';
        else if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) {
          errors.pincode = 'Please enter a valid pincode';
        }
        break;
        
      case 4:
        if (!formData.currentEducationLevel) errors.currentEducationLevel = 'Education level is required';
        if (formData.careerInterests.length === 0) {
          errors.careerInterests = 'Please select at least one career interest';
        }
        break;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(4)) return;
    
    setIsLoading(true);
    
    // Remove confirmPassword before sending to backend
    const { confirmPassword, ...registrationData } = formData;
    
    const result = await register(registrationData);
    
    if (result.success) {
      navigate('/onboarding-complete');
    }
    
    setIsLoading(false);
  };

  const renderStepIndicator = () => (
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
      {[1, 2, 3, 4].map((step) => (
        <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
          <div 
            style={{
              width: '2rem',
              height: '2rem',
              borderRadius: '50%',
              backgroundColor: currentStep >= step ? 'var(--primary-600)' : 'var(--gray-300)',
              color: currentStep >= step ? 'white' : 'var(--gray-500)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}
          >
            {currentStep > step ? <CheckCircle className="w-4 h-4" /> : step}
          </div>
          {step < 4 && (
            <div 
              style={{
                width: '3rem',
                height: '2px',
                backgroundColor: currentStep > step ? 'var(--primary-600)' : 'var(--gray-300)',
                margin: '0 0.5rem'
              }}
            />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Basic Information</h3>
        <p className="text-gray-600">Let's start with the basics</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
            First Name
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              value={formData.firstName}
              onChange={handleChange}
              className={`input ${validationErrors.firstName ? 'input-error' : ''}`}
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Enter your first name"
            />
            <User className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
          </div>
          {validationErrors.firstName && (
            <p className="text-red-600 text-sm mt-1">{validationErrors.firstName}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
            Last Name
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              value={formData.lastName}
              onChange={handleChange}
              className={`input ${validationErrors.lastName ? 'input-error' : ''}`}
              style={{ paddingLeft: '2.5rem' }}
              placeholder="Enter your last name"
            />
            <User className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
          </div>
          {validationErrors.lastName && (
            <p className="text-red-600 text-sm mt-1">{validationErrors.lastName}</p>
          )}
        </div>
      </div>
      
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email Address
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            className={`input ${validationErrors.email ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Enter your email address"
          />
          <Mail className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
        </div>
        {validationErrors.email && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.email}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Password
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={formData.password}
            onChange={handleChange}
            className={`input ${validationErrors.password ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
            placeholder="Create a password"
          />
          <Lock className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{ position: 'absolute', right: '0.75rem', top: '0.625rem', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5 text-gray-400" />
            ) : (
              <Eye className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>
        {validationErrors.password && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.password}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
          Confirm Password
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`input ${validationErrors.confirmPassword ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
            placeholder="Confirm your password"
          />
          <Lock className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            style={{ position: 'absolute', right: '0.75rem', top: '0.625rem', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            {showConfirmPassword ? (
              <EyeOff className="w-5 h-5 text-gray-400" />
            ) : (
              <Eye className="w-5 h-5 text-gray-400" />
            )}
          </button>
        </div>
        {validationErrors.confirmPassword && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.confirmPassword}</p>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Personal Details</h3>
        <p className="text-gray-600">Tell us more about yourself</p>
      </div>
      
      <div>
        <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-1">
          Date of Birth
        </label>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          required
          value={formData.dateOfBirth}
          onChange={handleChange}
          className={`input ${validationErrors.dateOfBirth ? 'input-error' : ''}`}
        />
        {validationErrors.dateOfBirth && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.dateOfBirth}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
          Gender
        </label>
        <select
          id="gender"
          name="gender"
          required
          value={formData.gender}
          onChange={handleChange}
          className={`input ${validationErrors.gender ? 'input-error' : ''}`}
        >
          <option value="">Select your gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
          <option value="prefer-not-to-say">Prefer not to say</option>
        </select>
        {validationErrors.gender && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.gender}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            className={`input ${validationErrors.phone ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Enter your phone number"
          />
          <Phone className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
        </div>
        {validationErrors.phone && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.phone}</p>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Location Information</h3>
        <p className="text-gray-600">Help us understand your location</p>
      </div>
      
      <div>
        <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
          State
        </label>
        <div style={{ position: 'relative' }}>
          <select
            id="state"
            name="state"
            required
            value={formData.state}
            onChange={handleChange}
            className={`input ${validationErrors.state ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem' }}
          >
            <option value="">Select your state</option>
            {indianStates.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
          <MapPin className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
        </div>
        {validationErrors.state && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.state}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
          City
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="city"
            name="city"
            type="text"
            required
            value={formData.city}
            onChange={handleChange}
            className={`input ${validationErrors.city ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem' }}
            placeholder="Enter your city"
          />
          <MapPin className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
        </div>
        {validationErrors.city && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.city}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="pincode" className="block text-sm font-medium text-gray-700 mb-1">
          Pincode
        </label>
        <input
          id="pincode"
          name="pincode"
          type="text"
          required
          value={formData.pincode}
          onChange={handleChange}
          className={`input ${validationErrors.pincode ? 'input-error' : ''}`}
          placeholder="Enter your pincode"
          maxLength="6"
        />
        {validationErrors.pincode && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.pincode}</p>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Education & Career Interests</h3>
        <p className="text-gray-600">Let's understand your academic and career aspirations</p>
      </div>
      
      <div>
        <label htmlFor="currentEducationLevel" className="block text-sm font-medium text-gray-700 mb-1">
          Current Education Level
        </label>
        <div style={{ position: 'relative' }}>
          <select
            id="currentEducationLevel"
            name="currentEducationLevel"
            required
            value={formData.currentEducationLevel}
            onChange={handleChange}
            className={`input ${validationErrors.currentEducationLevel ? 'input-error' : ''}`}
            style={{ paddingLeft: '2.5rem' }}
          >
            <option value="">Select your education level</option>
            <option value="10th">10th Grade</option>
            <option value="12th">12th Grade</option>
            <option value="undergraduate">Undergraduate</option>
            <option value="postgraduate">Postgraduate</option>
            <option value="diploma">Diploma</option>
            <option value="other">Other</option>
          </select>
          <GraduationCap className="w-5 h-5 text-gray-400" style={{ position: 'absolute', left: '0.75rem', top: '0.625rem' }} />
        </div>
        {validationErrors.currentEducationLevel && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.currentEducationLevel}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="stream" className="block text-sm font-medium text-gray-700 mb-1">
          Stream (Optional)
        </label>
        <select
          id="stream"
          name="stream"
          value={formData.stream}
          onChange={handleChange}
          className="input"
        >
          <option value="">Select your stream</option>
          <option value="science">Science</option>
          <option value="commerce">Commerce</option>
          <option value="arts">Arts</option>
          <option value="engineering">Engineering</option>
          <option value="medical">Medical</option>
          <option value="other">Other</option>
        </select>
      </div>
      
      <div>
        <label htmlFor="institution" className="block text-sm font-medium text-gray-700 mb-1">
          Institution (Optional)
        </label>
        <input
          id="institution"
          name="institution"
          type="text"
          value={formData.institution}
          onChange={handleChange}
          className="input"
          placeholder="Enter your school/college name"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Career Interests (Select at least one)
        </label>
        <div className="grid grid-cols-2 gap-3">
          {careerOptions.map(career => (
            <label key={career} className="flex items-center">
              <input
                type="checkbox"
                name="careerInterests"
                value={career}
                checked={formData.careerInterests.includes(career)}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">{career}</span>
            </label>
          ))}
        </div>
        {validationErrors.careerInterests && (
          <p className="text-red-600 text-sm mt-1">{validationErrors.careerInterests}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">C</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Join CareerAI Navigator
          </h2>
          <p className="mt-2 text-gray-600">
            Create your account in just a few steps
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow rounded-lg">
          {renderStepIndicator()}
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}

            <div className="flex justify-between mt-8">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="btn btn-outline"
                  style={{ display: 'flex', alignItems: 'center' }}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </button>
              )}
              
              <div style={{ marginLeft: 'auto' }}>
                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center' }}
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </button>
                )}
              </div>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;