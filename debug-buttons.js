#!/usr/bin/env node

const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:3001/api';
const FRONTEND_URL = 'http://localhost:5173';

/**
 * API Helper Function
 */
async function apiCall(method, endpoint, data = null, auth = false, token = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (auth && token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
      config.data = data;
    }

    const response = await axios(config);
    return response;
  } catch (error) {
    if (error.response) {
      console.error(`❌ API Error (${error.response.status}):`, error.response.data);
      return error.response;
    } else {
      console.error('❌ Network Error:', error.message);
      throw error;
    }
  }
}

async function registerTestUser() {
  const testUser = {
    firstName: 'Debug',
    lastName: 'User',
    email: `debug_${Date.now()}@test.com`,
    password: 'Password123!',
    phone: '9876543210',
    state: 'Karnataka',
    city: 'Bangalore',
    dateOfBirth: '1995-01-01',
    gender: 'male',
    currentEducationLevel: 'undergraduate',
    stream: 'engineering',
    institution: 'Test College',
    careerInterests: ['Software Engineering', 'Data Science']
  };

  console.log('🧪 Registering test user...');
  const response = await apiCall('POST', '/auth/register', testUser);
  
  if ((response.status === 201 || response.status === 200) && response.data.status === 'success') {
    console.log('✅ User registered successfully');
    return response.data.data.token;
  } else {
    console.error('❌ Registration failed:', response.data);
    return null;
  }
}

async function testSaveJobButton(token) {
  console.log('\n🧪 Testing Save Job Button...');
  
  try {
    // First, get available jobs
    console.log('  Step 1: Fetching available jobs...');
    const jobsResponse = await apiCall('GET', '/jobs/search?limit=1', null, true, token);
    
    if (jobsResponse.status !== 200) {
      console.error('❌ Failed to fetch jobs:', jobsResponse.data);
      return;
    }
    
    if (jobsResponse.data.jobs.length === 0) {
      console.error('❌ No jobs available for testing');
      return;
    }
    
    const job = jobsResponse.data.jobs[0];
    console.log(`  Found job: ${job.title} at ${job.company}`);
    console.log(`  Job object keys:`, Object.keys(job));
    console.log(`  Job ID: ${job._id || job.id}`);
    console.log(`  Job ID type: ${typeof (job._id || job.id)}`);
    
    // Use either _id or create a temporary ID for simulated jobs
    const jobId = job._id || job.id || `temp_${Date.now()}`;
    
    // Try to save the job
    console.log('  Step 2: Attempting to save job...');
    const saveResponse = await apiCall('POST', '/jobs/save', { 
      jobId: jobId 
    }, true, token);
    
    console.log(`  Save response status: ${saveResponse.status}`);
    console.log(`  Save response data:`, saveResponse.data);
    
    if (saveResponse.status === 200 && saveResponse.data.success) {
      console.log('✅ Save job button works correctly');
    } else {
      console.log('❌ Save job button failed');
      console.log('   Request payload:', { jobId: jobId });
      console.log('   Response:', saveResponse.data);
    }
    
  } catch (error) {
    console.error('❌ Save job test error:', error.message);
  }
}

async function testFollowUserButton(token) {
  console.log('\n🧪 Testing Follow User Button...');
  
  try {
    // First, search for users
    console.log('  Step 1: Searching for users...');
    const searchResponse = await apiCall('GET', '/social/search?query=test', null, true, token);
    
    console.log(`  Search response status: ${searchResponse.status}`);
    console.log(`  Search response data:`, searchResponse.data);
    
    if (searchResponse.status !== 200) {
      console.error('❌ Failed to search users:', searchResponse.data);
      return;
    }
    
    if (!searchResponse.data.data || searchResponse.data.data.length === 0) {
      console.log('  No users found, creating another test user...');
      
      // Register another user to follow
      const anotherUser = {
        firstName: 'Follow',
        lastName: 'Target',
        email: `follow_target_${Date.now()}@test.com`,
        password: 'Password123!',
        confirmPassword: 'Password123!',
        phoneNumber: '9876543211',
        state: 'Karnataka',
        city: 'Bangalore',
        dateOfBirth: '1995-01-01',
        gender: 'female',
        highestEducation: 'bachelor',
        fieldOfStudy: 'Computer Science',
        currentYear: '3',
        collegeName: 'Test College 2',
        careerInterests: ['Data Science']
      };
      
      const newUserResponse = await apiCall('POST', '/auth/register', anotherUser);
      if (newUserResponse.status === 201) {
        console.log('  ✅ Created target user for follow test');
        // Search again
        const newSearchResponse = await apiCall('GET', '/social/search?query=Follow', null, true, token);
        if (newSearchResponse.status === 200 && newSearchResponse.data.data.length > 0) {
          const targetUser = newSearchResponse.data.data[0];
          console.log(`  Target user found: ${targetUser.firstName} ${targetUser.lastName}`);
          console.log(`  Target user ID: ${targetUser._id}`);
          
          // Try to follow
          console.log('  Step 2: Attempting to follow user...');
          const followResponse = await apiCall('POST', '/social/connect', { 
            userId: targetUser._id 
          }, true, token);
          
          console.log(`  Follow response status: ${followResponse.status}`);
          console.log(`  Follow response data:`, followResponse.data);
          
          if (followResponse.status === 200 || followResponse.status === 201) {
            console.log('✅ Follow user button works correctly');
          } else {
            console.log('❌ Follow user button failed');
            console.log('   Request payload:', { userId: targetUser._id });
            console.log('   Response:', followResponse.data);
          }
        }
      }
    } else {
      const targetUser = searchResponse.data.data[0];
      console.log(`  Target user found: ${targetUser.firstName} ${targetUser.lastName}`);
      console.log(`  Target user ID: ${targetUser._id}`);
      
      // Try to follow
      console.log('  Step 2: Attempting to follow user...');
      const followResponse = await apiCall('POST', '/social/connect', { 
        userId: targetUser._id 
      }, true, token);
      
      console.log(`  Follow response status: ${followResponse.status}`);
      console.log(`  Follow response data:`, followResponse.data);
      
      if (followResponse.status === 200 || followResponse.status === 201) {
        console.log('✅ Follow user button works correctly');
      } else {
        console.log('❌ Follow user button failed');
        console.log('   Request payload:', { userId: targetUser._id });
        console.log('   Response:', followResponse.data);
      }
    }
    
  } catch (error) {
    console.error('❌ Follow user test error:', error.message);
  }
}

async function runDebugTests() {
  console.log('🔧 DEBUGGING FRONTEND BUTTON ISSUES');
  console.log('================================================================================');
  
  try {
    // Check server availability
    console.log('🧪 Checking server availability...');
    const healthCheck = await apiCall('GET', '/health');
    if (healthCheck.status !== 200) {
      console.error('❌ Backend server not available');
      return;
    }
    console.log('✅ Backend server is running');
    
    // Register a test user
    const token = await registerTestUser();
    if (!token) {
      console.error('❌ Failed to register test user');
      return;
    }
    
    // Test save job button
    await testSaveJobButton(token);
    
    // Test follow user button  
    await testFollowUserButton(token);
    
    console.log('\n🎯 DEBUG COMPLETE');
    
  } catch (error) {
    console.error('❌ Debug test failed:', error.message);
  }
}

// Run the debug tests
runDebugTests().catch(error => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});