#!/usr/bin/env node

const axios = require('axios');

async function debugSuccessStories() {
  console.log('🔍 DEBUGGING SUCCESS STORIES');
  console.log('================================================================================');
  
  const BASE_URL = 'http://localhost:3001/api';
  
  try {
    // Register user and get token
    const registerData = {
      firstName: 'Debug',
      lastName: 'Stories',
      email: `debugstories_${Date.now()}@test.com`,
      password: 'Password123!',
      phone: '9876543210',
      state: 'Karnataka',
      city: 'Bangalore',
      dateOfBirth: '1995-01-01',
      gender: 'male',
      currentEducationLevel: 'undergraduate',
      stream: 'engineering',
      institution: 'Test College',
      careerInterests: ['Software Engineering']
    };
    
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, registerData);
    const authToken = registerResponse.data.data.token;
    const authHeaders = { Authorization: `Bearer ${authToken}` };
    
    console.log('✅ User registered');

    // Test different query parameters
    console.log('\n1️⃣ Testing different success story queries...');
    
    // Default query (status=approved)
    const defaultResponse = await axios.get(`${BASE_URL}/success-stories`, { headers: authHeaders });
    console.log(`✅ Default query (status=approved): ${defaultResponse.data.stories?.length || 0} stories`);
    
    // No status filter
    const noStatusResponse = await axios.get(`${BASE_URL}/success-stories?status=`, { headers: authHeaders });
    console.log(`✅ No status filter: ${noStatusResponse.data.stories?.length || 0} stories`);
    
    // All status values
    const allStatusResponse = await axios.get(`${BASE_URL}/success-stories?status=all`, { headers: authHeaders });
    console.log(`✅ Status=all: ${allStatusResponse.data.stories?.length || 0} stories`);
    
    // Try pending status
    const pendingResponse = await axios.get(`${BASE_URL}/success-stories?status=pending`, { headers: authHeaders });
    console.log(`✅ Status=pending: ${pendingResponse.data.stories?.length || 0} stories`);
    
    // Create a new story
    console.log('\n2️⃣ Creating a new success story...');
    const storyData = {
      title: 'Debug Success Story',
      careerTransition: {
        fromRole: 'Student',
        toRole: 'Developer'
      },
      industry: 'Technology',
      challenges: 'Learning new technologies and finding opportunities was challenging initially.',
      solutions: 'Used online resources, built projects, and networked with professionals.',
      keyTakeaways: 'Consistency and practical application are key to success in tech.',
      advice: 'Start building projects early and do not hesitate to ask for help when needed.',
      timeframe: '6 months'
    };
    
    const createResponse = await axios.post(`${BASE_URL}/success-stories`, storyData, { headers: authHeaders });
    console.log('✅ Story created:', createResponse.data.success);
    console.log('📄 Created story data:', JSON.stringify(createResponse.data.data, null, 2));
    
    // Try to fetch again after creation
    console.log('\n3️⃣ Fetching stories after creation...');
    const afterCreateResponse = await axios.get(`${BASE_URL}/success-stories`, { headers: authHeaders });
    console.log(`✅ Stories after creation: ${afterCreateResponse.data.stories?.length || 0} stories`);
    
    // Debug the actual response structure
    console.log('📄 Response structure:', Object.keys(afterCreateResponse.data));
    console.log('📄 Full response:', JSON.stringify(afterCreateResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

debugSuccessStories();