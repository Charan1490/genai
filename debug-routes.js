const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

async function testRoutes() {
  try {
    // 1. Register a test user
    console.log('1. Registering test user...');
    const registerData = {
      firstName: 'Test',
      lastName: 'User',
      email: `test_debug_${Date.now()}@example.com`,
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

    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, registerData);
    const authToken = registerResponse.data.token;
    console.log('✅ User registered, token obtained');

    // 2. Test learning routes
    console.log('\\n2. Testing learning routes...');
    
    const config = {
      headers: { Authorization: `Bearer ${authToken}` }
    };

    try {
      const skillGapResponse = await axios.get(`${BASE_URL}/learning/skill-gap-analysis`, config);
      console.log('✅ Skill gap analysis works:', skillGapResponse.status);
    } catch (error) {
      console.log('❌ Skill gap analysis failed:', error.response?.status, error.response?.data?.message || error.message);
    }

    try {
      const learningPathResponse = await axios.get(`${BASE_URL}/learning/learning-path`, config);
      console.log('✅ Learning path works:', learningPathResponse.status);
    } catch (error) {
      console.log('❌ Learning path failed:', error.response?.status, error.response?.data?.message || error.message);
    }

    // 3. Test progress routes
    console.log('\\n3. Testing progress routes...');
    
    try {
      const progressData = {
        skillsLearned: ['JavaScript'],
        hoursStudied: 5,
        coursesCompleted: 1
      };
      const progressResponse = await axios.post(`${BASE_URL}/progress/update`, progressData, config);
      console.log('✅ Progress update works:', progressResponse.status);
    } catch (error) {
      console.log('❌ Progress update failed:', error.response?.status, error.response?.data?.message || error.message);
    }

    try {
      const dashboardResponse = await axios.get(`${BASE_URL}/progress/dashboard`, config);
      console.log('✅ Progress dashboard works:', dashboardResponse.status);
    } catch (error) {
      console.log('❌ Progress dashboard failed:', error.response?.status, error.response?.data?.message || error.message);
    }

    // 4. Test adaptive routes
    console.log('\\n4. Testing adaptive routes...');
    
    try {
      const adaptiveResponse = await axios.get(`${BASE_URL}/adaptive/recommendations`, config);
      console.log('✅ Adaptive recommendations works:', adaptiveResponse.status);
    } catch (error) {
      console.log('❌ Adaptive recommendations failed:', error.response?.status, error.response?.data?.message || error.message);
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testRoutes();