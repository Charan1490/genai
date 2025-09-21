#!/usr/bin/env node

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// Test configuration
let authToken = null;

console.log('🔍 DETAILED POST CREATION AND RETRIEVAL DEBUG');
console.log('================================================================================');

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
    console.error(`❌ API Error (${error.response?.status}):`, error.response?.data);
    return error.response;
  }
}

async function registerAndLogin() {
  const testUser = {
    firstName: 'Debug',
    lastName: 'User',
    email: `debugpost_${Date.now()}@test.com`,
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

  console.log('🔑 Registering and logging in...');
  const registerResponse = await apiCall('POST', '/auth/register', testUser);
  
  console.log('Registration response status:', registerResponse.status);
  console.log('Registration response data status:', registerResponse.data?.status);
  
  if ((registerResponse.status === 200 || registerResponse.status === 201) && registerResponse.data.status === 'success') {
    authToken = registerResponse.data.data.token;
    console.log('✅ Registration successful, token received');
    return authToken;
  } else {
    console.error('❌ Registration failed. Status:', registerResponse.status);
    console.error('Response data:', registerResponse.data);
    return null;
  }
}

async function testForumFlow() {
  console.log('\n📋 TESTING COMPLETE FORUM FLOW');
  console.log('================================================================================');
  
  // Step 1: Get categories
  console.log('1️⃣ Getting forum categories...');
  const categoriesResponse = await apiCall('GET', '/forum/categories', null, true, authToken);
  console.log('Categories response status:', categoriesResponse.status);
  if (categoriesResponse.data?.success) {
    const categories = categoriesResponse.data.data.categories;
    console.log(`✅ Found ${categories.length} categories`);
    if (categories.length > 0) {
      console.log('First category:', {
        id: categories[0]._id,
        name: categories[0].name
      });
    }
  } else {
    console.log('❌ Failed to get categories');
  }

  // Step 2: Get existing posts BEFORE creating new one
  console.log('\n2️⃣ Getting existing posts (before creation)...');
  const existingPostsResponse = await apiCall('GET', '/forum/posts', null, true, authToken);
  console.log('Existing posts response status:', existingPostsResponse.status);
  if (existingPostsResponse.data?.success) {
    const existingPosts = existingPostsResponse.data.data.posts;
    console.log(`📄 Found ${existingPosts.length} existing posts`);
  }

  // Step 3: Create a new post
  console.log('\n3️⃣ Creating a new forum post...');
  const postData = {
    title: `Debug Forum Post ${Date.now()}`,
    content: 'This is a detailed debug post to test the complete forum flow. It should appear in the posts list immediately after creation.',
    category: 'general-discussion',
    tags: ['debug', 'test']
  };
  
  const createResponse = await apiCall('POST', '/forum/posts', postData, true, authToken);
  console.log('Create post response status:', createResponse.status);
  console.log('Create post response:', JSON.stringify(createResponse.data, null, 2));
  
  let createdPostId = null;
  if (createResponse.data?.success) {
    createdPostId = createResponse.data.data.post?._id || createResponse.data.data.post?.id;
    console.log('✅ Post created with ID:', createdPostId);
  } else {
    console.log('❌ Failed to create post');
    return;
  }

  // Step 4: Get posts immediately after creation
  console.log('\n4️⃣ Getting posts immediately after creation...');
  const immediatePostsResponse = await apiCall('GET', '/forum/posts', null, true, authToken);
  console.log('Immediate posts response status:', immediatePostsResponse.status);
  if (immediatePostsResponse.data?.success) {
    const immediatePosts = immediatePostsResponse.data.data.posts;
    console.log(`📄 Found ${immediatePosts.length} posts after creation`);
    
    // Check if our post is in the list
    const ourPost = immediatePosts.find(post => 
      post._id === createdPostId || 
      post.id === createdPostId ||
      post.title.includes('Debug Forum Post')
    );
    
    if (ourPost) {
      console.log('✅ Our post found in the list!');
      console.log('Post details:', {
        id: ourPost._id || ourPost.id,
        title: ourPost.title,
        author: ourPost.author?.firstName + ' ' + ourPost.author?.lastName
      });
    } else {
      console.log('❌ Our post NOT found in the list');
      console.log('Available posts:');
      immediatePosts.forEach((post, index) => {
        console.log(`  ${index + 1}. ${post.title} (ID: ${post._id || post.id})`);
      });
    }
  } else {
    console.log('❌ Failed to get posts after creation');
  }

  // Step 5: Wait and try again
  console.log('\n5️⃣ Waiting 2 seconds and trying again...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  const delayedPostsResponse = await apiCall('GET', '/forum/posts', null, true, authToken);
  console.log('Delayed posts response status:', delayedPostsResponse.status);
  if (delayedPostsResponse.data?.success) {
    const delayedPosts = delayedPostsResponse.data.data.posts;
    console.log(`📄 Found ${delayedPosts.length} posts after delay`);
    
    const ourPost = delayedPosts.find(post => 
      post._id === createdPostId || 
      post.id === createdPostId ||
      post.title.includes('Debug Forum Post')
    );
    
    if (ourPost) {
      console.log('✅ Our post found after delay!');
    } else {
      console.log('❌ Our post STILL not found after delay');
    }
  }

  // Step 6: Try to get the specific post by ID
  if (createdPostId) {
    console.log('\n6️⃣ Trying to get the specific post by ID...');
    const specificPostResponse = await apiCall('GET', `/forum/posts/${createdPostId}`, null, true, authToken);
    console.log('Specific post response status:', specificPostResponse.status);
    if (specificPostResponse.data?.success) {
      console.log('✅ Found the specific post by ID');
      console.log('Post title:', specificPostResponse.data.data.topic?.title);
    } else {
      console.log('❌ Could not find the specific post by ID');
    }
  }
}

async function main() {
  const token = await registerAndLogin();
  if (!token) {
    console.log('❌ Failed to authenticate');
    return;
  }

  await testForumFlow();
  
  console.log('\n🎯 DEBUG COMPLETE');
}

main().catch(console.error);