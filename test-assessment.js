const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

async function testAssessmentAPI() {
  console.log('🔍 TESTING ASSESSMENT API');
  console.log('================================================================================');

  try {
    // 1. Register a test user
    console.log('1️⃣ Registering test user...');
    const timestamp = Date.now();
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
      firstName: 'Assessment',
      lastName: 'Tester',
      email: `assessment${timestamp}@test.com`,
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

    // 2. Test assessment status endpoint
    console.log('\n2️⃣ Testing assessment status...');
    try {
      const statusResponse = await axios.get(`${BASE_URL}/assessments/status`, config);
      console.log('✅ Assessment status retrieved:');
      console.log(JSON.stringify(statusResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Assessment status failed:', error.response?.data || error.message);
    }

    // 3. Test personality assessment submission
    console.log('\n3️⃣ Testing personality assessment...');
    const personalityData = {
      answers: [
        { questionId: 1, score: 4, trait: 'openness' },
        { questionId: 2, score: 3, trait: 'conscientiousness' },
        { questionId: 3, score: 5, trait: 'extraversion' },
        { questionId: 4, score: 2, trait: 'agreeableness' },
        { questionId: 5, score: 4, trait: 'neuroticism' }
      ]
    };

    try {
      const personalityResponse = await axios.post(`${BASE_URL}/assessments/personality`, personalityData, config);
      console.log('✅ Personality assessment submitted:', personalityResponse.data.status);
    } catch (error) {
      console.log('❌ Personality assessment failed:', error.response?.data || error.message);
    }

    // 4. Test skills assessment submission
    console.log('\n4️⃣ Testing skills assessment...');
    const skillsData = {
      answers: [
        { category: 'technical', skill: 'Programming', score: 80 },
        { category: 'interpersonal', skill: 'Communication', score: 90 },
        { category: 'cognitive', skill: 'Problem Solving', score: 75 }
      ]
    };

    try {
      const skillsResponse = await axios.post(`${BASE_URL}/assessments/skills`, skillsData, config);
      console.log('✅ Skills assessment submitted:', skillsResponse.data.status);
    } catch (error) {
      console.log('❌ Skills assessment failed:', error.response?.data || error.message);
    }

    // 5. Test interests assessment submission
    console.log('\n5️⃣ Testing interests assessment...');
    const interestsData = {
      answers: [
        { interest: 'Technology', score: 5 },
        { interest: 'Business', score: 4 },
        { interest: 'Creative Arts', score: 3 }
      ]
    };

    try {
      const interestsResponse = await axios.post(`${BASE_URL}/assessments/interests`, interestsData, config);
      console.log('✅ Interests assessment submitted:', interestsResponse.data.status);
    } catch (error) {
      console.log('❌ Interests assessment failed:', error.response?.data || error.message);
    }

    // 6. Test recommendations endpoint
    console.log('\n6️⃣ Testing career recommendations...');
    try {
      const recommendationsResponse = await axios.get(`${BASE_URL}/assessments/recommendations`, config);
      console.log('✅ Career recommendations retrieved');
      console.log('📄 Recommendations:', JSON.stringify(recommendationsResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Career recommendations failed:', error.response?.data || error.message);
    }

    // 7. Final status check
    console.log('\n7️⃣ Final assessment status check...');
    try {
      const finalStatusResponse = await axios.get(`${BASE_URL}/assessments/status`, config);
      console.log('✅ Final assessment status:');
      console.log(JSON.stringify(finalStatusResponse.data, null, 2));
    } catch (error) {
      console.log('❌ Final status check failed:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAssessmentAPI();