#!/usr/bin/env node

const axios = require('axios');

const BACKEND_URL = 'http://localhost:3001/api';

async function testPostCreation() {
  console.log('🧪 TESTING POST CREATION FUNCTIONALITY');
  console.log('================================================================================');
  
  try {
    // 1. Check server health
    console.log('🔍 Checking server health...');
    const healthResponse = await axios.get(`${BACKEND_URL}/health`);
    console.log('✅ Server is healthy');
    
    // 2. Register a test user
    console.log('\n🔍 Registering test user...');
    const testUser = {
      firstName: 'Test',
      lastName: 'User',
      email: `testpost_${Date.now()}@example.com`,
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
    
    const registerResponse = await axios.post(`${BACKEND_URL}/auth/register`, testUser);
    const token = registerResponse.data.data.token;
    console.log('✅ User registered successfully');
    
    const authHeaders = { Authorization: `Bearer ${token}` };
    
    // 3. Test Forum Post Creation
    console.log('\n🔍 Testing Forum Post Creation...');
    const forumPostData = {
      title: 'Test Forum Post',
      content: 'This is a test forum post to check if posts are being created and displayed properly.',
      category: 'general'
    };
    
    const forumResponse = await axios.post(`${BACKEND_URL}/forum/posts`, forumPostData, { headers: authHeaders });
    console.log('✅ Forum post created successfully');
    console.log('📄 Forum post response:', JSON.stringify(forumResponse.data, null, 2));
    
    // 4. Test Success Story Creation
    console.log('\n🔍 Testing Success Story Creation...');
    const storyData = {
      title: 'Test Success Story',
      careerTransition: {
        fromRole: 'Student',
        toRole: 'Software Engineer'
      },
      industry: 'Technology',
      challenges: 'Finding the right learning path and gaining practical experience was challenging.',
      solutions: 'Used online courses, built projects, and networked with professionals.',
      keyTakeaways: 'Consistent learning and practical application are key to success.',
      advice: 'Start building projects early and dont be afraid to ask for help.',
      timeframe: '6 months'
    };
    
    const storyResponse = await axios.post(`${BACKEND_URL}/success-stories`, storyData, { headers: authHeaders });
    console.log('✅ Success story created successfully');
    console.log('📄 Success story response:', JSON.stringify(storyResponse.data, null, 2));
    
    // 5. Verify posts can be retrieved
    console.log('\n🔍 Testing Post Retrieval...');
    const forumListResponse = await axios.get(`${BACKEND_URL}/forum/posts`, { headers: authHeaders });
    console.log(`✅ Forum posts retrieved: ${forumListResponse.data.posts?.length || 0} posts`);
    
    const storiesListResponse = await axios.get(`${BACKEND_URL}/success-stories`, { headers: authHeaders });
    console.log(`✅ Success stories retrieved: ${storiesListResponse.data.stories?.length || 0} stories`);
    
    console.log('\n🎉 ALL TESTS PASSED! Post creation is working correctly.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testPostCreation();