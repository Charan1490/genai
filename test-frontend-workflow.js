#!/usr/bin/env node

const axios = require('axios');

// Test exactly what the frontend is doing
async function testFrontendFlow() {
  console.log('🎯 TESTING EXACT FRONTEND WORKFLOW');
  console.log('================================================================================');
  
  const BASE_URL = 'http://localhost:3001/api';
  let authToken = null;
  
  try {
    // 1. Register and get token (like frontend does)
    console.log('1️⃣ Registering user...');
    const registerData = {
      firstName: 'Frontend',
      lastName: 'Test',
      email: `frontend_${Date.now()}@test.com`,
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
    authToken = registerResponse.data.data.token;
    console.log('✅ User registered and token received');
    
    const authHeaders = { Authorization: `Bearer ${authToken}` };
    
    // 2. Test the exact API calls that forumAPI.getPosts makes
    console.log('\n2️⃣ Testing forumAPI.getPosts() equivalent...');
    
    // First, test with no parameters (default call)
    const postsResponse1 = await axios.get(`${BASE_URL}/forum/posts`, { headers: authHeaders });
    console.log(`✅ GET /forum/posts: Found ${postsResponse1.data.data?.posts?.length || 0} posts`);
    
    // Test with search parameter (what frontend might do)
    const postsResponse2 = await axios.get(`${BASE_URL}/forum/posts?search=test`, { headers: authHeaders });
    console.log(`✅ GET /forum/posts?search=test: Found ${postsResponse2.data.data?.posts?.length || 0} posts`);
    
    // Test with category parameter
    const postsResponse3 = await axios.get(`${BASE_URL}/forum/posts?category=general`, { headers: authHeaders });
    console.log(`✅ GET /forum/posts?category=general: Found ${postsResponse3.data.data?.posts?.length || 0} posts`);
    
    // 3. Test the exact API call that forumAPI.createPost makes
    console.log('\n3️⃣ Testing forumAPI.createPost() equivalent...');
    const postData = {
      title: 'Frontend Test Post',
      content: 'This is exactly how the frontend creates posts.',
      category: 'general'
    };
    
    const createResponse = await axios.post(`${BASE_URL}/forum/posts`, postData, { headers: authHeaders });
    console.log('✅ Post created:', createResponse.data.success);
    console.log('📄 Created post structure:', JSON.stringify(createResponse.data.data, null, 2));
    
    // 4. Immediately fetch posts again (like frontend does after creation)
    console.log('\n4️⃣ Fetching posts after creation (like frontend fetchForumData)...');
    const postsAfterCreate = await axios.get(`${BASE_URL}/forum/posts`, { headers: authHeaders });
    console.log(`✅ Posts after creation: ${postsAfterCreate.data.data?.posts?.length || 0} posts`);
    
    // Check if our new post is in the list
    const allPosts = postsAfterCreate.data.data?.posts || [];
    const ourPost = allPosts.find(post => post.title === 'Frontend Test Post');
    if (ourPost) {
      console.log('✅ Our new post is in the list!');
      console.log('📄 Post in list:', {
        id: ourPost._id,
        title: ourPost.title,
        author: ourPost.author?.firstName + ' ' + ourPost.author?.lastName
      });
    } else {
      console.log('❌ Our new post is NOT in the list!');
      console.log('📄 Available posts:', allPosts.map(p => ({ id: p._id, title: p.title })));
    }
    
    // 5. Test success stories too
    console.log('\n5️⃣ Testing Success Stories workflow...');
    const storyData = {
      title: 'Frontend Test Story',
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
    
    const storyCreateResponse = await axios.post(`${BASE_URL}/success-stories`, storyData, { headers: authHeaders });
    console.log('✅ Success story created:', storyCreateResponse.data.success);
    
    const storiesResponse = await axios.get(`${BASE_URL}/success-stories`, { headers: authHeaders });
    console.log(`✅ Success stories retrieved: ${storiesResponse.data.stories?.length || 0} stories`);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testFrontendFlow();