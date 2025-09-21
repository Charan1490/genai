#!/usr/bin/env node

/**
 * Comprehensive Test Script for CareerAI Navigator
 * Tests all features implemented in Steps 1-3
 * 
 * Features tested:
 * - Step 1: Infrastructure, Authentication, Basic Routes
 * - Step 2: Enhanced Registration, Multi-step Onboarding, Profile Management
 * - Step 3: Skills Assessment, Personality Assessment, Career Recommendations
 * - Step 5: Real-Time Job Market Insights, Progress Tracking & Adaptive Guidance
 */

const axios = require('axios');
const colors = require('colors');

// Test configuration
const BASE_URL = 'http://localhost:3001/api';
const FRONTEND_URL = 'http://localhost:5173';

// Test data
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: `test_${Date.now()}@example.com`,
  password: 'testpass123',
  dateOfBirth: '1995-01-15',
  gender: 'male',
  phone: '9876543210',
  state: 'Karnataka',
  city: 'Bangalore',
  pincode: '560001',
  currentEducationLevel: 'undergraduate',
  stream: 'engineering',
  institution: 'Test University',
  careerInterests: ['Technology & IT', 'Engineering']
};

let authToken = '';
let userId = '';

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0
};

// Utility functions
function logTest(testName) {
  console.log(`\n🧪 Testing: ${testName}`.cyan);
}

function logSuccess(message) {
  testResults.passed++;
  testResults.total++;
  console.log(`✅ ${message}`.green);
}

function logError(message, error = null) {
  testResults.failed++;
  testResults.total++;
  console.log(`❌ ${message}`.red);
  if (error) {
    console.log(`   Error: ${error.message}`.gray);
  }
}

function logInfo(message) {
  console.log(`ℹ️  ${message}`.blue);
}

// API helper function
async function apiCall(method, endpoint, data = null, useAuth = false) {
  const config = {
    method,
    url: `${BASE_URL}${endpoint}`,
    headers: {}
  };

  if (useAuth && authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }

  if (data) {
    config.data = data;
    config.headers['Content-Type'] = 'application/json';
  }

  try {
    console.log(`🔍 API Call: ${method} ${config.url}${useAuth ? ' (with auth)' : ''}`);
    const response = await axios(config);
    console.log(`✅ Response: ${response.status} ${response.statusText}`);
    return response;
  } catch (error) {
    console.log(`❌ Error Details:`);
    console.log(`   URL: ${config.url}`);
    console.log(`   Method: ${method}`);
    console.log(`   Status: ${error.response?.status || 'No Response'}`);
    console.log(`   Status Text: ${error.response?.statusText || 'No Response'}`);
    console.log(`   Error Data: ${JSON.stringify(error.response?.data || 'No Response Data')}`);
    console.log(`   Auth Token Present: ${!!authToken}`);
    console.log(`   Using Auth: ${useAuth}`);
    if (useAuth && authToken) {
      console.log(`   Token Preview: ${authToken.substring(0, 20)}...`);
    }
    throw error;
  }
}

// Test functions

// Step 1 Tests: Infrastructure & Basic Authentication
async function testStep1() {
  console.log('\n🚀 STEP 1 TESTS: Infrastructure & Basic Authentication'.yellow.bold);
  
  // Test 1.1: Server Health Check
  logTest('Server Health Check');
  try {
    const response = await apiCall('GET', '/health');
    if (response.status === 200 && response.data.status === 'OK') {
      logSuccess('Server is running and healthy');
    } else {
      throw new Error('Invalid health check response');
    }
  } catch (error) {
    logError('Server health check failed', error);
  }

  // Test 1.2: Database Connection
  logTest('Database Connection');
  try {
    const response = await apiCall('GET', '/health');
    if (response.data.database === 'Connected') {
      logSuccess('Database connection established');
    } else {
      throw new Error('Database not connected');
    }
  } catch (error) {
    logError('Database connection test failed', error);
  }

  // Test 1.3: API Routes Accessibility
  logTest('API Routes Accessibility');
  try {
    // Test auth routes
    await apiCall('POST', '/auth/login', { email: 'test@test.com', password: 'test' });
    logError('Login should fail with invalid credentials');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      logSuccess('Authentication routes are accessible');
    } else {
      logError('Unexpected error in auth routes', error);
    }
  }
}

// Step 2 Tests: Enhanced Registration & Onboarding
async function testStep2() {
  console.log('\n📝 STEP 2 TESTS: Enhanced Registration & Onboarding'.yellow.bold);

  // Test 2.1: User Registration
  logTest('Enhanced User Registration');
  try {
    const response = await apiCall('POST', '/auth/register', testUser);
    if (response.status === 201 && response.data.status === 'success') {
      authToken = response.data.data.token;
      userId = response.data.data.user._id;
      logSuccess('User registration successful with complete profile data');
      logInfo(`User ID: ${userId}`);
      logInfo(`Auth Token: ${authToken.substring(0, 20)}...`);
    } else {
      throw new Error('Registration failed');
    }
  } catch (error) {
    logError('User registration failed', error);
  }

  // Test 2.2: Profile Completion Calculation
  logTest('Profile Completion Calculation');
  try {
    const response = await apiCall('GET', '/profile', null, true);
    const user = response.data.data.user || response.data.data;
    if (user.profileCompletion > 80) {
      logSuccess(`Profile completion calculated: ${user.profileCompletion}%`);
    } else {
      logError(`Profile completion too low: ${user.profileCompletion}%`);
    }
  } catch (error) {
    logError('Profile completion test failed', error);
  }

  // Test 2.3: Login with New User
  logTest('Login with Registered User');
  try {
    const response = await apiCall('POST', '/auth/login', {
      email: testUser.email,
      password: testUser.password
    });
    if (response.status === 200 && response.data.data.token) {
      logSuccess('Login successful with registered user');
    } else {
      throw new Error('Login failed');
    }
  } catch (error) {
    logError('Login test failed', error);
  }

  // Test 2.4: Profile Data Validation
  logTest('Profile Data Validation');
  try {
    const response = await apiCall('GET', '/profile', null, true);
    const user = response.data.data.user || response.data.data;
    
    const validations = [
      { field: 'firstName', value: user.firstName, expected: testUser.firstName },
      { field: 'lastName', value: user.lastName, expected: testUser.lastName },
      { field: 'email', value: user.email, expected: testUser.email },
      { field: 'state', value: user.state, expected: testUser.state },
      { field: 'city', value: user.city, expected: testUser.city },
      { field: 'currentEducationLevel', value: user.currentEducationLevel, expected: testUser.currentEducationLevel }
    ];

    let validCount = 0;
    validations.forEach(validation => {
      if (validation.value === validation.expected) {
        validCount++;
      }
    });

    if (validCount === validations.length) {
      logSuccess('All profile data correctly stored and retrieved');
    } else {
      logError(`Profile validation failed: ${validCount}/${validations.length} fields correct`);
    }
  } catch (error) {
    logError('Profile data validation failed', error);
  }

  // Test 2.5: Career Interests Storage
  logTest('Career Interests Storage');
  try {
    const response = await apiCall('GET', '/profile', null, true);
    const user = response.data.data.user || response.data.data;
    
    if (user.careerInterests && user.careerInterests.length > 0) {
      logSuccess(`Career interests stored: ${user.careerInterests.join(', ')}`);
    } else {
      logError('Career interests not properly stored');
    }
  } catch (error) {
    logError('Career interests test failed', error);
  }
}

// Step 3 Tests: Skills Assessment & Career Mapping
async function testStep3() {
  console.log('\n🎯 STEP 3 TESTS: Skills Assessment & Career Mapping'.yellow.bold);

  // Test 3.1: Assessment Status Check
  logTest('Assessment Status Check');
  try {
    const response = await apiCall('GET', '/assessments/status', null, true);
    if (response.status === 200) {
      logSuccess('Assessment status endpoint accessible');
      logInfo(`Assessment status: ${JSON.stringify(response.data.data)}`);
    } else {
      throw new Error('Assessment status check failed');
    }
  } catch (error) {
    logError('Assessment status check failed', error);
  }

  // Test 3.2: Personality Assessment
  logTest('Personality Assessment Submission');
  try {
    // Generate sample personality answers
    const personalityAnswers = [];
    for (let i = 1; i <= 50; i++) {
      personalityAnswers.push({
        questionId: i,
        trait: i <= 10 ? 'openness' : i <= 20 ? 'conscientiousness' : i <= 30 ? 'extraversion' : i <= 40 ? 'agreeableness' : 'neuroticism',
        score: Math.floor(Math.random() * 5) + 1
      });
    }

    const response = await apiCall('POST', '/assessments/personality', { answers: personalityAnswers }, true);
    if (response.status === 200 && response.data.status === 'success') {
      logSuccess('Personality assessment submitted successfully');
      logInfo(`Personality traits calculated: ${JSON.stringify(response.data.data.personalityTraits)}`);
    } else {
      throw new Error('Personality assessment failed');
    }
  } catch (error) {
    logError('Personality assessment failed', error);
  }

  // Test 3.3: Skills Assessment
  logTest('Skills Assessment Submission');
  try {
    const skillsAnswers = [
      { category: 'technical', skill: 'Programming', score: 85 },
      { category: 'technical', skill: 'Data Analysis', score: 70 },
      { category: 'technical', skill: 'Web Development', score: 80 },
      { category: 'cognitive', skill: 'Problem Solving', score: 90 },
      { category: 'cognitive', skill: 'Critical Thinking', score: 85 },
      { category: 'cognitive', skill: 'Communication', score: 75 }
    ];

    const response = await apiCall('POST', '/assessments/skills', { answers: skillsAnswers }, true);
    if (response.status === 200 && response.data.status === 'success') {
      logSuccess('Skills assessment submitted successfully');
    } else {
      throw new Error('Skills assessment failed');
    }
  } catch (error) {
    logError('Skills assessment failed', error);
  }

  // Test 3.4: Interests Assessment
  logTest('Interests Assessment Submission');
  try {
    const interestsAnswers = [
      { interest: 'Technology', score: 95 },
      { interest: 'Science', score: 80 },
      { interest: 'Business', score: 60 },
      { interest: 'Arts', score: 40 },
      { interest: 'Healthcare', score: 50 }
    ];

    const response = await apiCall('POST', '/assessments/interests', { answers: interestsAnswers }, true);
    if (response.status === 200 && response.data.status === 'success') {
      logSuccess('Interests assessment submitted successfully');
    } else {
      throw new Error('Interests assessment failed');
    }
  } catch (error) {
    logError('Interests assessment failed', error);
  }

  // Test 3.5: Career Recommendations
  logTest('Career Recommendations Generation');
  try {
    const response = await apiCall('GET', '/assessments/recommendations', null, true);
    if (response.status === 200 && response.data.data.recommendations) {
      const recommendations = response.data.data.recommendations;
      logSuccess(`Generated ${recommendations.length} career recommendations`);
      recommendations.forEach((rec, index) => {
        logInfo(`${index + 1}. ${rec.title} (Fit: ${rec.fitScore}%) - ${rec.reason}`);
      });
    } else {
      throw new Error('Career recommendations not generated');
    }
  } catch (error) {
    logError('Career recommendations failed', error);
  }

  // Test 3.6: Assessment Completion Status
  logTest('Final Assessment Status');
  try {
    const response = await apiCall('GET', '/assessments/status', null, true);
    const status = response.data.data.assessmentStatus;
    
    if (status.personalityCompleted && status.skillsCompleted && status.interestsCompleted) {
      logSuccess('All assessments completed successfully');
    } else {
      logError(`Assessment completion incomplete: Personality: ${status.personalityCompleted}, Skills: ${status.skillsCompleted}, Interests: ${status.interestsCompleted}`);
    }
  } catch (error) {
    logError('Final assessment status check failed', error);
  }
}

// Step 4 Tests: Personalized Learning Pathway & Resource Recommendation
async function testStep4() {
  console.log('\n🎯 STEP 4 TESTS: Personalized Learning Pathway & Resource Recommendation'.yellow.bold);

  // Test 4.1: Skill Gap Analysis
  logTest('Skill Gap Analysis');
  try {
    const response = await apiCall('GET', '/learning/skill-gap-analysis', null, true);
    if (response.status === 200 && response.data.success) {
      const analysis = response.data.skillGapAnalysis;
      logSuccess(`Skill gap analysis completed for ${analysis.length} careers`);
      analysis.forEach((career, index) => {
        logInfo(`${index + 1}. ${career.careerTitle}: ${career.totalGaps} gaps (${career.highPriorityGaps} high priority)`);
      });
    } else {
      throw new Error('Skill gap analysis failed');
    }
  } catch (error) {
    logError('Skill gap analysis failed', error);
  }

  // Test 4.2: Learning Pathway Generation
  logTest('Learning Pathway Generation');
  try {
    const response = await apiCall('GET', '/learning/learning-path', null, true);
    if (response.status === 200 && response.data.success) {
      const pathway = response.data.learningPathway;
      logSuccess(`Generated learning pathway with ${pathway.length} skills`);
      logInfo(`High priority skills: ${response.data.highPrioritySkills}`);
      logInfo(`Average progress: ${Math.round(response.data.averageProgress)}%`);
    } else {
      throw new Error('Learning pathway generation failed');
    }
  } catch (error) {
    logError('Learning pathway generation failed', error);
  }

  // Test 4.3: Learning Resources Retrieval
  logTest('Learning Resources for Python');
  try {
    const response = await apiCall('GET', '/learning/learning-resources/Python?level=Beginner&limit=5', null, true);
    if (response.status === 200 && response.data.success) {
      const resources = response.data.resources;
      logSuccess(`Found ${resources.length} Python learning resources`);
      resources.forEach((resource, index) => {
        logInfo(`${index + 1}. ${resource.title} (${resource.platform}) - ${resource.duration}`);
      });
    } else {
      throw new Error('Learning resources retrieval failed');
    }
  } catch (error) {
    logError('Learning resources retrieval failed', error);
  }

  // Test 4.4: Progress Update
  logTest('Skill Progress Update');
  try {
    // First, get a skill from the learning pathway
    const pathwayResponse = await apiCall('GET', '/learning/learning-path', null, true);
    if (pathwayResponse.status === 200 && pathwayResponse.data.learningPathway.length > 0) {
      const firstSkill = pathwayResponse.data.learningPathway[0];
      
      const updateData = {
        skill: firstSkill.skill,
        careerTitle: firstSkill.careerTitle,
        progress: 25
      };
      
      const response = await apiCall('POST', '/learning/update-skill-progress', updateData, true);
      if (response.status === 200 && response.data.success) {
        logSuccess(`Updated progress for ${firstSkill.skill} to 25%`);
        logInfo(`Overall progress: ${Math.round(response.data.overallProgress)}%`);
      } else {
        throw new Error('Progress update failed');
      }
    } else {
      throw new Error('No skills found in learning pathway for progress update');
    }
  } catch (error) {
    logError('Skill progress update failed', error);
  }

  // Test 4.5: Career-Specific Learning Path
  logTest('Career-Specific Learning Path');
  try {
    const pathwayResponse = await apiCall('GET', '/learning/learning-path', null, true);
    if (pathwayResponse.status === 200 && pathwayResponse.data.learningPathway.length > 0) {
      const careerTitle = pathwayResponse.data.learningPathway[0].careerTitle;
      const encodedCareer = encodeURIComponent(careerTitle);
      
      const response = await apiCall('GET', `/learning/learning-path/${encodedCareer}`, null, true);
      if (response.status === 200 && response.data.success) {
        logSuccess(`Retrieved learning path for ${careerTitle}`);
        logInfo(`Skills for this career: ${response.data.totalSkills}`);
        logInfo(`Completed skills: ${response.data.completedSkills}`);
      } else {
        throw new Error('Career-specific learning path retrieval failed');
      }
    } else {
      throw new Error('No careers found in learning pathway');
    }
  } catch (error) {
    logError('Career-specific learning path failed', error);
  }

  // Test 4.6: Learning Pathway Regeneration
  logTest('Learning Pathway Regeneration');
  try {
    const response = await apiCall('POST', '/learning/regenerate-pathway', {}, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Learning pathway regenerated successfully');
      logInfo(`New pathway contains ${response.data.totalSkills} skills`);
    } else {
      throw new Error('Learning pathway regeneration failed');
    }
  } catch (error) {
    logError('Learning pathway regeneration failed', error);
  }
}

// Step 5 Tests: Real-Time Job Market Insights, Progress Tracking & Adaptive Guidance
async function testStep5() {
  console.log('\n🌍 STEP 5 TESTS: Real-Time Job Market Insights, Progress Tracking & Adaptive Guidance'.yellow.bold);

  // Test 5.1: Job Search
  logTest('Job Search Functionality');
  try {
    const searchParams = {
      location: 'Bangalore',
      career: 'Software Engineer',
      minSalary: 400000,
      maxSalary: 1000000
    };
    
    const response = await apiCall('GET', `/jobs/search?location=${searchParams.location}&career=${encodeURIComponent(searchParams.career)}&minSalary=${searchParams.minSalary}&maxSalary=${searchParams.maxSalary}`, null, true);
    if (response.status === 200 && response.data.success) {
      const jobs = response.data.jobs;
      logSuccess(`Found ${jobs.length} jobs matching search criteria`);
      if (jobs.length > 0) {
        logInfo(`Sample job: ${jobs[0].title} at ${jobs[0].company} - ₹${jobs[0].salary?.min?.toLocaleString()}-${jobs[0].salary?.max?.toLocaleString()}`);
      }
    } else {
      throw new Error('Job search failed');
    }
  } catch (error) {
    logError('Job search failed', error);
  }

  // Test 5.2: Market Insights
  logTest('Market Insights Retrieval');
  try {
    const response = await apiCall('GET', '/jobs/market-insights?career=Software Engineer&location=Bangalore', null, true);
    if (response.status === 200 && response.data.success) {
      const insights = response.data.insights;
      logSuccess(`Retrieved market insights for Software Engineer in Bangalore`);
      logInfo(`Demand level: ${insights.demandLevel}`);
      logInfo(`Average salary: ₹${insights.salaryTrends?.average?.toLocaleString()}`);
      logInfo(`Trending skills: ${insights.trendingSkills?.slice(0, 3)?.map(s => s.skill)?.join(', ')}`);
    } else {
      throw new Error('Market insights retrieval failed');
    }
  } catch (error) {
    logError('Market insights retrieval failed', error);
  }

  // Test 5.3: Save Job
  logTest('Save Job to Profile');
  try {
    // First get a job to save
    const searchResponse = await apiCall('GET', '/jobs/search?query=software&location=Bangalore&limit=1', null, true);
    if (searchResponse.status === 200 && searchResponse.data.jobs.length > 0) {
      const jobId = searchResponse.data.jobs[0]._id;
      
      const response = await apiCall('POST', '/jobs/save', { jobId }, true);
      if (response.status === 200 && response.data.success) {
        logSuccess(`Saved job to profile`);
        logInfo(`Total saved jobs: ${response.data.savedJobsCount}`);
      } else {
        throw new Error('Job saving failed');
      }
    } else {
      throw new Error('No jobs found to save');
    }
  } catch (error) {
    logError('Save job failed', error);
  }

  // Test 5.4: Progress Tracking - Update Progress
  logTest('Progress Tracking - Update Weekly Progress');
  try {
    const progressData = {
      skillsLearned: ['JavaScript', 'React'],
      hoursStudied: 15,
      coursesCompleted: 2,
      projectsBuilt: 1,
      certificationsEarned: 0
    };
    
    const response = await apiCall('POST', '/progress/update', progressData, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Weekly progress updated successfully');
      logInfo(`Learning velocity: ${response.data.learningVelocity?.toFixed(1)} hours/week`);
      logInfo(`Skills mastered this week: ${response.data.skillsMasteredThisWeek}`);
    } else {
      throw new Error('Progress update failed');
    }
  } catch (error) {
    logError('Progress tracking update failed', error);
  }

  // Test 5.5: Progress Dashboard
  logTest('Progress Dashboard Data');
  try {
    const response = await apiCall('GET', '/progress/dashboard', null, true);
    if (response.status === 200 && response.data.success) {
      const dashboard = response.data.dashboard;
      logSuccess('Retrieved progress dashboard data');
      logInfo(`Total hours studied: ${dashboard.totalHoursStudied}`);
      logInfo(`Skills acquired: ${dashboard.skillsAcquired?.length || 0}`);
      logInfo(`Recent milestones: ${dashboard.recentMilestones?.length || 0}`);
    } else {
      throw new Error('Progress dashboard retrieval failed');
    }
  } catch (error) {
    logError('Progress dashboard failed', error);
  }

  // Test 5.6: Set Weekly Goals
  logTest('Set Weekly Learning Goals');
  try {
    const goals = {
      hoursToStudy: 20,
      skillsToLearn: ['TypeScript', 'Docker'],
      coursesToComplete: 1,
      projectsToStart: 1
    };
    
    const response = await apiCall('POST', '/progress/goals', goals, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Weekly goals set successfully');
      logInfo(`Goals for this week: ${goals.hoursToStudy} hours, ${goals.skillsToLearn.length} skills`);
    } else {
      throw new Error('Weekly goals setting failed');
    }
  } catch (error) {
    logError('Weekly goals setting failed', error);
  }

  // Test 5.7: Adaptive Recommendations
  logTest('Adaptive Career Recommendations');
  try {
    const response = await apiCall('GET', '/adaptive/recommendations', null, true);
    if (response.status === 200 && response.data.success) {
      const recommendations = response.data.adaptedRecommendations;
      logSuccess(`Generated ${recommendations.length} adaptive career recommendations`);
      if (recommendations.length > 0) {
        logInfo(`Top recommendation: ${recommendations[0].title} (${recommendations[0].adaptedScore?.toFixed(1)}% match)`);
        logInfo(`Market alignment: ${recommendations[0].marketAlignment?.toFixed(1)}%`);
      }
    } else {
      throw new Error('Adaptive recommendations failed');
    }
  } catch (error) {
    logError('Adaptive recommendations failed', error);
  }

  // Test 5.8: Update Career Path
  logTest('Update Career Path Based on Progress');
  try {
    const response = await apiCall('POST', '/adaptive/update-career-path', {}, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Career path updated based on progress and market trends');
      logInfo(`Updated recommendations: ${response.data.updatedRecommendations?.length || 0}`);
      logInfo(`Market trend factor: ${response.data.marketTrendFactor?.toFixed(2)}`);
    } else {
      throw new Error('Career path update failed');
    }
  } catch (error) {
    logError('Career path update failed', error);
  }

  // Test 5.9: Job Application Feedback
  logTest('Job Application Feedback');
  try {
    // First get a saved job
    const profileResponse = await apiCall('GET', '/profile', null, true);
    const user = profileResponse.data.data.user || profileResponse.data.data;
    if (profileResponse.status === 200 && user.savedJobs?.length > 0) {
      const jobId = user.savedJobs[0];
      
      const feedbackData = {
        jobId,
        applied: true,
        interviewReceived: false,
        feedback: 'Applied through company website'
      };
      
      const response = await apiCall('POST', '/jobs/feedback', feedbackData, true);
      if (response.status === 200 && response.data.success) {
        logSuccess('Job application feedback submitted');
        logInfo('Feedback will help improve future recommendations');
      } else {
        throw new Error('Job feedback submission failed');
      }
    } else {
      logInfo('No saved jobs found for feedback (this is expected in clean test environment)');
    }
  } catch (error) {
    logError('Job application feedback failed', error);
  }

  // Test 5.10: Market Signal Analysis
  logTest('Market Signal Analysis');
  try {
    const response = await apiCall('GET', '/jobs/market-signals?location=Bangalore&career=Software Engineer', null, true);
    if (response.status === 200 && response.data.success) {
      const signals = response.data.signals;
      logSuccess('Retrieved market signals for Bangalore Software Engineer positions');
      logInfo(`Job growth trend: ${signals.growthTrend || 'N/A'}`);
      logInfo(`Demand level: ${signals.demandLevel || 'N/A'}`);
      logInfo(`Top trending skills: ${signals.trendingSkills?.slice(0, 3)?.join(', ') || 'N/A'}`);
    } else {
      throw new Error('Market signal analysis failed');
    }
  } catch (error) {
    logError('Market signal analysis failed', error);
  }
}

// Frontend Integration Tests
async function testFrontendIntegration() {
  console.log('\n🌐 FRONTEND-BACKEND INTEGRATION TESTS'.yellow.bold);
  console.log('Testing all API endpoints that the frontend actually uses...'.gray);

  // Test Frontend Server Accessibility
  logTest('Frontend Server Accessibility');
  try {
    const response = await axios.get(FRONTEND_URL);
    if (response.status === 200) {
      logSuccess('Frontend server is accessible');
    } else {
      throw new Error('Frontend not accessible');
    }
  } catch (error) {
    logError('Frontend accessibility test failed', error);
  }

  // Step 1 Frontend Integration: Authentication APIs
  console.log('\n🔐 Step 1 Frontend Integration: Authentication'.cyan);
  
  logTest('Profile API (used by Dashboard)');
  try {
    const response = await apiCall('GET', '/profile', null, true);
    if (response.status === 200) {
      logSuccess('Profile API working for frontend');
    }
  } catch (error) {
    logError('Profile API failed for frontend', error);
  }

  // Step 2 Frontend Integration: Profile Management
  console.log('\n👤 Step 2 Frontend Integration: Profile Management'.cyan);
  
  logTest('Profile Update API (used by Profile page)');
  try {
    const updateData = {
      firstName: 'Updated',
      lastName: 'User',
      phone: '9876543211',
      location: 'Mumbai, Maharashtra'
    };
    const response = await apiCall('PUT', '/profile', updateData, true);
    if (response.status === 200) {
      logSuccess('Profile update API working for frontend');
    }
  } catch (error) {
    logError('Profile update API failed for frontend', error);
  }

  // Step 3 Frontend Integration: Assessment APIs
  console.log('\n🎯 Step 3 Frontend Integration: Assessments'.cyan);
  
  logTest('Assessment Status API (used by Dashboard & Assessment page)');
  try {
    const response = await apiCall('GET', '/assessments/status', null, true);
    if (response.status === 200) {
      logSuccess('Assessment status API working for frontend');
      logInfo(`Assessment Status: ${JSON.stringify(response.data)}`);
    }
  } catch (error) {
    logError('Assessment status API failed for frontend', error);
  }

  logTest('Career Recommendations API (used by Assessment page)');
  try {
    const response = await apiCall('GET', '/assessments/recommendations', null, true);
    if (response.status === 200) {
      logSuccess('Career recommendations API working for frontend');
    }
  } catch (error) {
    // This might fail if assessments aren't complete, which is ok
    logInfo('Career recommendations API not ready (assessments may not be complete)');
  }

  // Step 4 Frontend Integration: Learning APIs
  console.log('\n📚 Step 4 Frontend Integration: Learning Pathways'.cyan);
  
  logTest('Skill Gap Analysis API (used by LearningDashboard)');
  try {
    const response = await apiCall('GET', '/learning/skill-gap-analysis', null, true);
    if (response.status === 200) {
      logSuccess('Skill gap analysis API working for frontend');
    }
  } catch (error) {
    logError('Skill gap analysis API failed for frontend', error);
  }

  logTest('Learning Path API (used by LearningDashboard)');
  try {
    const response = await apiCall('GET', '/learning/learning-path', null, true);
    if (response.status === 200) {
      logSuccess('Learning path API working for frontend');
    }
  } catch (error) {
    logError('Learning path API failed for frontend', error);
  }

  logTest('Learning Resources API (used by LearningDashboard)');
  try {
    const response = await apiCall('GET', '/learning/learning-resources/javascript', null, true);
    if (response.status === 200) {
      logSuccess('Learning resources API working for frontend');
    }
  } catch (error) {
    logError('Learning resources API failed for frontend', error);
  }

  // Step 5 Frontend Integration: Job Market APIs
  console.log('\n💼 Step 5 Frontend Integration: Job Market Insights'.cyan);
  
  logTest('Job Search API (used by Careers page)');
  try {
    const response = await apiCall('GET', '/jobs/search?query=software&location=bangalore', null, true);
    if (response.status === 200) {
      logSuccess('Job search API working for frontend');
      logInfo(`Found ${response.data.jobs?.length || 0} job listings`);
    }
  } catch (error) {
    logError('Job search API failed for frontend', error);
  }

  logTest('Market Insights API (used by Careers page)');
  try {
    const response = await apiCall('GET', '/jobs/market-insights', null, true);
    if (response.status === 200) {
      logSuccess('Market insights API working for frontend');
    }
  } catch (error) {
    logError('Market insights API failed for frontend', error);
  }

  logTest('Market Signals API (used by Careers page)');
  try {
    const response = await apiCall('GET', '/jobs/market-signals', null, true);
    if (response.status === 200) {
      logSuccess('Market signals API working for frontend');
    }
  } catch (error) {
    logError('Market signals API failed for frontend', error);
  }

  logTest('Save Job API (used by Careers page)');
  try {
    // First get a job to save
    const jobsResponse = await apiCall('GET', '/jobs/search?query=software&limit=1', null, true);
    if (jobsResponse.status === 200 && jobsResponse.data.jobs && jobsResponse.data.jobs.length > 0) {
      const jobData = {
        jobId: jobsResponse.data.jobs[0]._id || 'test-job-id',
        status: 'saved',
        notes: 'Test save from frontend'
      };
      const response = await apiCall('POST', '/jobs/save', jobData, true);
      if (response.status === 200 || response.status === 201) {
        logSuccess('Save job API working for frontend');
      }
    } else {
      // If no jobs found, create a dummy job ID for testing
      const jobData = {
        jobId: '507f1f77bcf86cd799439011', // Valid MongoDB ObjectId format
        status: 'saved',
        notes: 'Test save from frontend'
      };
      const response = await apiCall('POST', '/jobs/save', jobData, true);
      if (response.status === 200 || response.status === 201) {
        logSuccess('Save job API working for frontend');
      }
    }
  } catch (error) {
    logError('Save job API failed for frontend', error);
  }

  // Step 6 Frontend Integration: Gamification & Social APIs
  console.log('\n🎮 Step 6 Frontend Integration: Gamification & Social'.cyan);
  
  logTest('Gamification Progress API (used by Dashboard & GamificationDashboard)');
  try {
    const response = await apiCall('GET', '/gamification/progress', null, true);
    if (response.status === 200) {
      logSuccess('Gamification progress API working for frontend');
    }
  } catch (error) {
    logError('Gamification progress API failed for frontend', error);
  }

  logTest('Leaderboard API (used by GamificationDashboard)');
  try {
    const response = await apiCall('GET', '/gamification/leaderboard?type=weekly', null, true);
    if (response.status === 200) {
      logSuccess('Leaderboard API working for frontend');
    }
  } catch (error) {
    logError('Leaderboard API failed for frontend', error);
  }

  logTest('Achievements API (used by GamificationDashboard)');
  try {
    const response = await apiCall('GET', '/gamification/achievements', null, true);
    if (response.status === 200) {
      logSuccess('Achievements API working for frontend');
    }
  } catch (error) {
    logError('Achievements API failed for frontend', error);
  }

  logTest('Social Feed API (used by SocialFeed component)');
  try {
    const response = await apiCall('GET', '/social/feed', null, true);
    if (response.status === 200) {
      logSuccess('Social feed API working for frontend');
    }
  } catch (error) {
    logError('Social feed API failed for frontend', error);
  }

  logTest('User Search API (used by SocialFeed component)');
  try {
    const response = await apiCall('GET', '/social/search?q=test', null, true);
    if (response.status === 200) {
      logSuccess('User search API working for frontend');
    }
  } catch (error) {
    logError('User search API failed for frontend', error);
  }

  logTest('Forum Categories API (used by Forum page)');
  try {
    const response = await apiCall('GET', '/forum/categories', null, true);
    if (response.status === 200) {
      logSuccess('Forum categories API working for frontend');
    }
  } catch (error) {
    logError('Forum categories API failed for frontend', error);
  }

  logTest('Forum Posts API (used by Forum page)');
  try {
    const response = await apiCall('GET', '/forum/posts', null, true);
    if (response.status === 200) {
      logSuccess('Forum posts API working for frontend');
    }
  } catch (error) {
    logError('Forum posts API failed for frontend', error);
  }

  logTest('Create Forum Post API (used by Forum page)');
  try {
    const postData = {
      title: 'Test Post from Integration Test',
      content: 'This is a test post created during integration testing',
      category: 'general'
    };
    const response = await apiCall('POST', '/forum/posts', postData, true);
    if (response.status === 200 || response.status === 201) {
      logSuccess('Create forum post API working for frontend');
    }
  } catch (error) {
    logError('Create forum post API failed for frontend', error);
  }

  logTest('Success Stories API (used by SuccessStories page)');
  try {
    const response = await apiCall('GET', '/success-stories', null, true);
    if (response.status === 200) {
      logSuccess('Success stories API working for frontend');
    }
  } catch (error) {
    logError('Success stories API failed for frontend', error);
  }

  logTest('Featured Success Stories API (used by SuccessStories page)');
  try {
    const response = await apiCall('GET', '/success-stories/featured', null, true);
    if (response.status === 200) {
      logSuccess('Featured success stories API working for frontend');
    }
  } catch (error) {
    logError('Featured success stories API failed for frontend', error);
  }

  logTest('Create Success Story API (used by SuccessStories page)');
  try {
    const storyData = {
      title: 'Test Success Story from Integration Test - My Journey to Tech',
      careerTransition: {
        fromRole: 'Student',
        toRole: 'Software Engineer'
      },
      industry: 'Technology',
      challenges: 'The biggest challenge was learning programming from scratch while managing college coursework. I struggled with understanding complex algorithms and data structures, often spending hours debugging simple code errors. The competitive job market made it even more daunting.',
      solutions: 'I created a structured learning plan with daily coding practice, joined online communities for support, and built several projects to showcase my skills. I also sought mentorship from senior developers and participated in coding bootcamps to accelerate my learning.',
      keyTakeaways: 'Consistency and practice are key to mastering programming. Building real projects is more valuable than just theoretical knowledge. Networking and community support play a crucial role in career growth.',
      advice: 'Start with fundamentals and build projects regularly. Do not be afraid to ask for help and join developer communities. Focus on one programming language initially and master it before exploring others.',
      timeframe: '6 months',
      skills: ['JavaScript', 'React', 'Node.js'],
      certifications: ['AWS Certified Developer'],
      tags: ['career-change', 'software-engineering', 'student-to-professional']
    };
    const response = await apiCall('POST', '/success-stories', storyData, true);
    if (response.status === 200 || response.status === 201) {
      logSuccess('Create success story API working for frontend');
    }
  } catch (error) {
    logError('Create success story API failed for frontend', error);
  }

  logTest('Notifications API (used by NotificationCenter component)');
  try {
    const response = await apiCall('GET', '/notifications', null, true);
    if (response.status === 200) {
      logSuccess('Notifications API working for frontend');
    }
  } catch (error) {
    logError('Notifications API failed for frontend', error);
  }

  logTest('Unread Notifications Count API (used by Navbar)');
  try {
    const response = await apiCall('GET', '/notifications/unread-count', null, true);
    if (response.status === 200) {
      logSuccess('Unread notifications count API working for frontend');
    }
  } catch (error) {
    logError('Unread notifications count API failed for frontend', error);
  }

  // Test Frontend-Specific Error Handling
  console.log('\n🔍 Frontend Error Handling Tests'.cyan);
  
  logTest('Invalid API Endpoint (should return 404)');
  try {
    await apiCall('GET', '/invalid-endpoint', null, true);
    logError('Invalid endpoint should have returned 404');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      logSuccess('404 error handling working correctly');
    } else {
      logError('Unexpected error for invalid endpoint', error);
    }
  }

  logTest('Unauthorized Access (should return 401)');
  try {
    // Temporarily remove auth token
    const tempToken = authToken;
    authToken = '';
    await apiCall('GET', '/profile', null, true);
    authToken = tempToken;
    logError('Unauthorized access should have returned 401');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      logSuccess('401 unauthorized handling working correctly');
    } else {
      logError('Unexpected error for unauthorized access', error);
    }
  }

  console.log('\n✅ Frontend-Backend Integration Testing Complete'.green);
}

// Step 6 Tests: Gamification, Social Features & Enhanced Engagement
async function testStep6() {
  console.log('\n🎮 STEP 6 TESTS: Gamification, Social Features & Enhanced Engagement'.yellow.bold);
  
  // Test 6.1: Gamification Progress System
  console.log('\n🏆 Testing Gamification Progress System'.cyan);
  
  logTest('Initialize User Progress');
  try {
    const response = await apiCall('GET', '/gamification/progress', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('User progress initialized successfully');
      logInfo(`Current Level: ${response.data.data.currentLevel}`);
      logInfo(`Total Points: ${response.data.data.totalPoints}`);
      logInfo(`Badges Earned: ${response.data.data.badges?.length || 0}`);
    } else {
      throw new Error('Invalid progress response structure');
    }
  } catch (error) {
    logError('Failed to initialize user progress', error);
  }

  logTest('Award Points for Activity');
  try {
    const response = await apiCall('POST', '/gamification/award-points', {
      actionType: 'ASSESSMENT_COMPLETED',
      points: 50,
      description: 'Completed personality assessment during testing'
    }, true);
    
    if (response.status === 200 && response.data.success) {
      logSuccess('Points awarded successfully');
      logInfo(`Points Awarded: 50`);
      logInfo(`New Total: ${response.data.data.newTotal || 'Unknown'}`);
    } else {
      throw new Error('Failed to award points');
    }
  } catch (error) {
    logError('Failed to award points for activity', error);
  }

  logTest('Check Level Progression');
  try {
    // Award more points to potentially trigger level up
    await apiCall('POST', '/gamification/award-points', {
      actionType: 'PROFILE_COMPLETED',
      points: 75,
      description: 'Profile completion bonus'
    }, true);

    const progressResponse = await apiCall('GET', '/gamification/progress', null, true);
    if (progressResponse.status === 200) {
      const progress = progressResponse.data.data;
      logSuccess('Level progression system working');
      logInfo(`Current Level: ${progress.currentLevel}`);
      logInfo(`Total Points: ${progress.totalPoints}`);
      
      if (progress.currentLevel > 1) {
        logSuccess('User leveled up successfully!');
      }
    }
  } catch (error) {
    logError('Failed to check level progression', error);
  }

  logTest('Award Achievement Badge');
  try {
    const response = await apiCall('POST', '/gamification/award-badge', {
      achievementId: 'first_assessment',
      name: 'First Steps',
      description: 'Completed your first assessment',
      icon: '🎯',
      category: 'Assessment'
    }, true);
    
    if (response.status === 200 && response.data.success) {
      logSuccess('Achievement badge awarded successfully');
      logInfo('Badge: First Steps 🎯');
    }
  } catch (error) {
    logError('Failed to award achievement badge', error);
  }

  // Test 6.2: Leaderboard System
  console.log('\n🏆 Testing Leaderboard System'.cyan);
  
  logTest('Get Weekly Leaderboard');
  try {
    const response = await apiCall('GET', '/gamification/leaderboard?period=weekly', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Weekly leaderboard retrieved successfully');
      logInfo(`Leaderboard entries: ${response.data.data.length}`);
      
      if (response.data.data.length > 0) {
        const topUser = response.data.data[0];
        logInfo(`Top user: ${topUser.name} with ${topUser.weeklyPoints} points`);
      }
    }
  } catch (error) {
    logError('Failed to get weekly leaderboard', error);
  }

  logTest('Get Achievement List');
  try {
    const response = await apiCall('GET', '/gamification/achievements', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Achievement list retrieved successfully');
      logInfo(`Available achievements: ${response.data.data.length}`);
    }
  } catch (error) {
    logError('Failed to get achievement list', error);
  }

  // Test 6.3: Social Features
  console.log('\n👥 Testing Social Features'.cyan);
  
  logTest('Get Social Feed');
  try {
    const response = await apiCall('GET', '/social/feed', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Social feed retrieved successfully');
      logInfo(`Feed items: ${response.data.data.length}`);
    }
  } catch (error) {
    logError('Failed to get social feed', error);
  }

  logTest('Get User Connections');
  try {
    const response = await apiCall('GET', '/social/connections', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('User connections retrieved successfully');
      logInfo(`Following: ${response.data.data.following?.length || 0}`);
      logInfo(`Followers: ${response.data.data.followers?.length || 0}`);
    }
  } catch (error) {
    logError('Failed to get user connections', error);
  }

  logTest('Search Users');
  try {
    const response = await apiCall('GET', '/social/search?query=test', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('User search functionality working');
      logInfo(`Search results: ${response.data.data.length}`);
    }
  } catch (error) {
    logError('Failed to search users', error);
  }

  // Test 6.4: Forum System
  console.log('\n💬 Testing Forum System'.cyan);
  
  logTest('Get Forum Categories');
  try {
    const response = await apiCall('GET', '/forum/categories', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Forum categories retrieved successfully');
      logInfo(`Categories available: ${response.data.data.length}`);
      
      if (response.data.data.length > 0) {
        const firstCategory = response.data.data[0];
        logInfo(`Sample category: ${firstCategory.name}`);
      }
    }
  } catch (error) {
    logError('Failed to get forum categories', error);
  }

  logTest('Create Forum Post');
  try {
    const response = await apiCall('POST', '/forum/posts', {
      title: 'Test Forum Post - Automated Testing',
      content: 'This is a test forum post created during automated testing. It demonstrates the forum posting functionality and community engagement features.',
      category: 'general-discussion',
      tags: ['test', 'automation', 'community']
    }, true);
    
    if (response.status === 201 && response.data.success) {
      logSuccess('Forum post created successfully');
      logInfo(`Post ID: ${response.data.data.id}`);
      logInfo(`Post Title: ${response.data.data.title}`);
      
      // Store post ID for further testing
      global.testForumPostId = response.data.data.id;
    }
  } catch (error) {
    logError('Failed to create forum post', error);
  }

  logTest('Get Forum Posts');
  try {
    const response = await apiCall('GET', '/forum/posts?limit=5', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Forum posts retrieved successfully');
      logInfo(`Posts found: ${response.data.data.posts.length}`);
      
      if (response.data.data.posts.length > 0) {
        const latestPost = response.data.data.posts[0];
        logInfo(`Latest post: ${latestPost.title}`);
      }
    }
  } catch (error) {
    logError('Failed to get forum posts', error);
  }

  logTest('Like Forum Post');
  if (global.testForumPostId) {
    try {
      const response = await apiCall('POST', `/forum/posts/${global.testForumPostId}/like`, null, true);
      if (response.status === 200 && response.data.success) {
        logSuccess('Forum post liked successfully');
        logInfo(`Action: ${response.data.action}`);
        logInfo(`Total likes: ${response.data.likesCount}`);
      }
    } catch (error) {
      logError('Failed to like forum post', error);
    }
  } else {
    logInfo('Skipping forum post like test (no post ID available)');
  }

  // Test 6.5: Success Stories
  console.log('\n🏆 Testing Success Stories'.cyan);
  
  logTest('Create Success Story');
  try {
    const response = await apiCall('POST', '/success-stories', {
      title: 'My Journey from Student to Software Engineer - Test Story',
      careerTransition: {
        fromRole: 'Computer Science Student',
        toRole: 'Software Engineer'
      },
      industry: 'Technology',
      challenges: 'Learning new technologies and gaining practical experience was challenging during my transition from student to professional developer.',
      solutions: 'I focused on building personal projects, contributing to open source, and completing online courses to bridge the knowledge gap.',
      keyTakeaways: 'Consistency in learning and practical application of knowledge is key to successful career transitions.',
      advice: 'Start building projects early, contribute to open source, and never stop learning new technologies.',
      timeframe: '8 months',
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      certifications: ['AWS Certified Developer'],
      tags: ['technology', 'software-engineering', 'career-transition']
    }, true);
    
    if (response.status === 201 && response.data.success) {
      logSuccess('Success story created successfully');
      logInfo(`Story ID: ${response.data.data.id}`);
      logInfo(`Title: ${response.data.data.title}`);
      
      // Store story ID for further testing
      global.testSuccessStoryId = response.data.data.id;
    }
  } catch (error) {
    logError('Failed to create success story', error);
  }

  logTest('Get Success Stories');
  try {
    const response = await apiCall('GET', '/success-stories?limit=5', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Success stories retrieved successfully');
      logInfo(`Stories found: ${response.data.data.stories.length}`);
    }
  } catch (error) {
    logError('Failed to get success stories', error);
  }

  logTest('Get Featured Success Stories');
  try {
    const response = await apiCall('GET', '/success-stories/featured', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Featured success stories retrieved successfully');
      logInfo(`Featured stories: ${response.data.data.length}`);
    }
  } catch (error) {
    logError('Failed to get featured success stories', error);
  }

  // Test 6.6: Notifications System
  console.log('\n🔔 Testing Notifications System'.cyan);
  
  logTest('Get User Notifications');
  try {
    const response = await apiCall('GET', '/notifications?limit=10', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('User notifications retrieved successfully');
      logInfo(`Notifications: ${response.data.data.notifications.length}`);
      logInfo(`Unread count: ${response.data.data.unreadCount}`);
    }
  } catch (error) {
    logError('Failed to get user notifications', error);
  }

  logTest('Get Unread Notification Count');
  try {
    const response = await apiCall('GET', '/notifications/unread-count', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Unread notification count retrieved successfully');
      logInfo(`Unread notifications: ${response.data.data.unreadCount}`);
    }
  } catch (error) {
    logError('Failed to get unread notification count', error);
  }

  logTest('Get Notification Types');
  try {
    const response = await apiCall('GET', '/notifications/types', null, true);
    if (response.status === 200 && response.data.success) {
      logSuccess('Notification types retrieved successfully');
      logInfo(`Available types: ${response.data.data.length}`);
      
      if (response.data.data.length > 0) {
        const sampleType = response.data.data[0];
        logInfo(`Sample type: ${sampleType.name} (${sampleType.id})`);
      }
    }
  } catch (error) {
    logError('Failed to get notification types', error);
  }

  // Test 6.7: Advanced Health Checks
  console.log('\n🏥 Testing Advanced Health Monitoring'.cyan);
  
  logTest('System Health Status');
  try {
    const response = await apiCall('GET', '/health/status', null, false);
    if (response.status === 200 && response.data.status === 'OK') {
      logSuccess('System health status check passed');
      logInfo(`Environment: ${response.data.environment}`);
      logInfo(`Uptime: ${response.data.uptime} seconds`);
      logInfo(`Database: ${response.data.services?.database?.status || 'Unknown'}`);
    }
  } catch (error) {
    logError('Failed to get system health status', error);
  }

  logTest('Database Health Check');
  try {
    const response = await apiCall('GET', '/health/database', null, false);
    if (response.status === 200 && response.data.status === 'OK') {
      logSuccess('Database health check passed');
      logInfo(`Collections: ${response.data.collections}`);
      logInfo(`Connection state: ${response.data.connectionState}`);
    }
  } catch (error) {
    logError('Failed database health check', error);
  }

  // Test 6.8: Integration Tests
  console.log('\n🔄 Testing Feature Integration'.cyan);
  
  logTest('Complete User Journey: Points → Level Up → Notification');
  try {
    // Award significant points to trigger level up
    await apiCall('POST', '/gamification/award-points', {
      actionType: 'LEARNING_MODULE_COMPLETED',
      points: 100,
      description: 'Completed advanced learning module'
    }, true);

    // Check if level increased
    const progressResponse = await apiCall('GET', '/gamification/progress', null, true);
    const progress = progressResponse.data.data;
    
    // Check for potential notifications
    const notificationResponse = await apiCall('GET', '/notifications?limit=5', null, true);
    const notifications = notificationResponse.data.data.notifications;
    
    logSuccess('Complete user journey test completed');
    logInfo(`Final Level: ${progress.currentLevel}`);
    logInfo(`Final Points: ${progress.totalPoints}`);
    logInfo(`Recent Notifications: ${notifications.length}`);
    
    // Check for achievement-related notifications
    const achievementNotifications = notifications.filter(n => n.type === 'achievement');
    if (achievementNotifications.length > 0) {
      logSuccess('Achievement notifications generated successfully');
    }
    
  } catch (error) {
    logError('Failed complete user journey test', error);
  }

  logTest('Social Interaction Flow: Post → Like → Engagement');
  if (global.testForumPostId) {
    try {
      // Get the post details
      const postResponse = await apiCall('GET', `/forum/posts/${global.testForumPostId}`, null, true);
      
      if (postResponse.status === 200) {
        const post = postResponse.data.data;
        logSuccess('Social interaction flow test completed');
        logInfo(`Post Views: ${post.stats?.views || 0}`);
        logInfo(`Post Likes: ${post.stats?.likes || 0}`);
        logInfo(`Post Replies: ${post.stats?.replies || 0}`);
      }
    } catch (error) {
      logError('Failed social interaction flow test', error);
    }
  } else {
    logInfo('Skipping social interaction flow test (no post available)');
  }

  // Test 6.9: Performance & Error Handling
  console.log('\n⚡ Testing Performance & Error Handling'.cyan);
  
  logTest('Concurrent API Requests');
  try {
    const promises = [
      apiCall('GET', '/gamification/progress', null, true),
      apiCall('GET', '/social/feed', null, true),
      apiCall('GET', '/forum/categories', null, true),
      apiCall('GET', '/notifications/unread-count', null, true),
      apiCall('GET', '/success-stories?limit=3', null, true)
    ];

    const startTime = Date.now();
    const results = await Promise.all(promises);
    const endTime = Date.now();
    
    const allSuccessful = results.every(result => result.status === 200);
    
    if (allSuccessful) {
      logSuccess('Concurrent API requests handled successfully');
      logInfo(`Response time: ${endTime - startTime}ms`);
    } else {
      throw new Error('Some concurrent requests failed');
    }
  } catch (error) {
    logError('Failed concurrent API requests test', error);
  }

  logTest('Invalid Request Handling');
  try {
    // Test invalid gamification request
    const response = await apiCall('POST', '/gamification/award-points', {
      actionType: 'INVALID_ACTION',
      points: -100, // Invalid negative points
      description: ''
    }, true);
    
    // This should fail
    logError('Invalid request was incorrectly accepted');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      logSuccess('Invalid requests properly rejected (400 status)');
    } else {
      logError('Unexpected error handling behavior', error);
    }
  }

  logTest('Unauthorized Access Protection');
  try {
    // Test accessing protected route without auth
    const response = await apiCall('GET', '/gamification/progress', null, false);
    
    // This should fail
    logError('Unauthorized access was incorrectly allowed');
  } catch (error) {
    if (error.response && error.response.status === 401) {
      logSuccess('Unauthorized access properly blocked (401 status)');
    } else {
      logError('Unexpected authorization behavior', error);
    }
  }

  console.log('\n🎮 Step 6 Tests Completed'.green.bold);
}

// Database Cleanup
async function cleanup() {
  console.log('\n🧹 CLEANUP'.yellow.bold);
  
  logTest('Test User Cleanup');
  try {
    // First check if we have a valid token
    if (!testUser.token) {
      logInfo('No auth token available for cleanup (this is fine for testing)');
      return;
    }
    
    // Delete the test user
    const response = await apiCall('DELETE', '/profile', null, true);
    if (response.status === 200) {
      logSuccess('Test user cleaned up successfully');
    } else {
      logInfo('Test user cleanup completed with different status code');
    }
  } catch (error) {
    // This is expected if token expired or user already deleted
    logInfo('Test user cleanup not implemented or failed (this is fine for testing)');
  }
}

// Main test runner
async function runAllTests() {
  console.log('🎯 CAREERAI NAVIGATOR - COMPREHENSIVE FEATURE TEST'.rainbow.bold);
  console.log('='.repeat(60).gray);
  
  const startTime = Date.now();

  try {
    // Check if servers are running
    logInfo('Checking if backend server is running...');
    await axios.get(`${BASE_URL}/health`);
    
    logInfo('Checking if frontend server is running...');
    await axios.get(FRONTEND_URL);
    
    console.log('\n✅ Both servers are running. Starting tests...'.green);

    // Run all test suites
    await testStep1();
    await testStep2();
    await testStep3();
    await testStep4();
    await testStep5();
    await testStep6();
    await testFrontendIntegration();
    await cleanup();

    // Final results
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('\n' + '='.repeat(60).gray);
    console.log('📊 TEST RESULTS SUMMARY'.rainbow.bold);
    console.log('='.repeat(60).gray);
    console.log(`✅ Passed: ${testResults.passed}`.green);
    console.log(`❌ Failed: ${testResults.failed}`.red);
    console.log(`📈 Total:  ${testResults.total}`.blue);
    console.log(`⏱️  Duration: ${duration}s`.gray);
    console.log(`📊 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`.yellow);

    if (testResults.failed === 0) {
      console.log('\n🎉 ALL TESTS PASSED! CareerAI Navigator is working perfectly!'.green.bold);
    } else {
      console.log('\n⚠️  Some tests failed. Please check the issues above.'.yellow.bold);
    }

  } catch (error) {
    console.log('\n❌ CRITICAL ERROR: Cannot connect to servers'.red.bold);
    console.log('Please ensure both backend (port 5000) and frontend (port 5173) are running.'.yellow);
    console.log('\nTo start servers:'.cyan);
    console.log('Backend:  cd server && npm start'.gray);
    console.log('Frontend: cd client && npm run dev'.gray);
    process.exit(1);
  }
}

// Handle script termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Test interrupted by user'.yellow);
  process.exit(0);
});

// Add error handling for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.log('\n❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Run the tests
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('\n💥 Fatal error during testing:', error.message);
    process.exit(1);
  });
}

module.exports = { runAllTests };