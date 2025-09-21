const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

async function testLearningPathAPI() {
  console.log('🔍 TESTING LEARNING PATH API');
  console.log('================================================================================');

  try {
    // 1. Register a test user
    console.log('1️⃣ Registering test user...');
    const timestamp = Date.now();
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      firstName: 'Learning',
      lastName: 'Tester',
      email: `learning${timestamp}@test.com`,
      password: 'testpass123',
      phone: '+1234567890',
      dateOfBirth: '2000-01-01',
      gender: 'other',
      state: 'Test State',
      city: 'Test City',
      currentEducationLevel: 'undergraduate'
    });

    console.log('✅ User registered');
    const token = registerResponse.data.data.token;
    console.log('🔑 Token received:', token ? 'Yes' : 'No');

    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };

    // 2. Test learning path endpoint
    console.log('\n2️⃣ Testing learning path...');
    try {
      const learningPathResponse = await axios.get(`${BASE_URL}/learning/learning-path`, config);
      console.log('✅ Learning path retrieved');
      console.log('📄 Learning path data:');
      console.log(JSON.stringify(learningPathResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Learning path failed:', error.response?.data || error.message);
    }

    // 3. Test skill gap analysis endpoint
    console.log('\n3️⃣ Testing skill gap analysis...');
    try {
      const skillGapResponse = await axios.get(`${BASE_URL}/learning/skill-gap-analysis`, config);
      console.log('✅ Skill gap analysis retrieved');
      console.log('📄 Skill gap data:');
      console.log(JSON.stringify(skillGapResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Skill gap analysis failed:', error.response?.data || error.message);
    }

    // 4. Test update skill progress endpoint
    console.log('\n4️⃣ Testing update skill progress...');
    const progressData = {
      skill: 'JavaScript',
      careerTitle: 'Web Developer',
      progress: 75,
      resourceUrl: 'https://example.com/js-course'
    };

    try {
      const progressResponse = await axios.post(`${BASE_URL}/learning/update-skill-progress`, progressData, config);
      console.log('✅ Skill progress updated');
      console.log('📄 Progress update response:');
      console.log(JSON.stringify(progressResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Skill progress update failed:', error.response?.data || error.message);
    }

    // 5. Test get learning resources endpoint
    console.log('\n5️⃣ Testing get learning resources...');
    try {
      const resourcesResponse = await axios.get(`${BASE_URL}/learning/learning-resources/JavaScript`, config);
      console.log('✅ Learning resources retrieved');
      console.log('📄 Learning resources data:');
      console.log(JSON.stringify(resourcesResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Learning resources failed:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testLearningPathAPI();