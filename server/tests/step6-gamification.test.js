const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const { GamificationService } = require('../services/GamificationService');

describe('Step 6: Gamification System Tests', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/careerai-test');
  });

  afterAll(async () => {
    // Clean up and close database connection
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear test data before each test
    await User.deleteMany({});
    await UserProgress.deleteMany({});

    // Create test user and get auth token
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'Password123!',
        dateOfBirth: '2000-01-01',
        location: 'Mumbai',
        currentEducation: 'undergraduate'
      });

    authToken = response.body.token;
    userId = response.body.user.id;
  });

  describe('Gamification Progress System', () => {
    test('Should create user progress on first gamification action', async () => {
      const response = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('currentLevel', 1);
      expect(response.body.data).toHaveProperty('totalPoints', 0);
      expect(response.body.data).toHaveProperty('badges');
    });

    test('Should award points for completing assessment', async () => {
      await request(app)
        .post('/api/gamification/award-points')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actionType: 'ASSESSMENT_COMPLETED',
          points: 50,
          description: 'Completed personality assessment'
        });

      const response = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.totalPoints).toBe(50);
    });

    test('Should level up user when reaching threshold', async () => {
      // Award enough points to reach level 2 (100 points)
      await request(app)
        .post('/api/gamification/award-points')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actionType: 'ASSESSMENT_COMPLETED',
          points: 100,
          description: 'Level up test'
        });

      const response = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.totalPoints).toBe(100);
      expect(response.body.data.currentLevel).toBe(2);
    });

    test('Should award badges for achievements', async () => {
      const response = await request(app)
        .post('/api/gamification/award-badge')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          achievementId: 'first_assessment',
          name: 'First Steps',
          description: 'Completed your first assessment',
          icon: '🎯'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const progressResponse = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(progressResponse.body.data.badges).toHaveLength(1);
      expect(progressResponse.body.data.badges[0].name).toBe('First Steps');
    });
  });

  describe('Leaderboard System', () => {
    test('Should get weekly leaderboard', async () => {
      // Award points to current user
      await request(app)
        .post('/api/gamification/award-points')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actionType: 'ASSESSMENT_COMPLETED',
          points: 75,
          description: 'Test points'
        });

      const response = await request(app)
        .get('/api/gamification/leaderboard?period=weekly')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data[0]).toHaveProperty('userId');
      expect(response.body.data[0]).toHaveProperty('weeklyPoints');
    });

    test('Should get achievements list', async () => {
      const response = await request(app)
        .get('/api/gamification/achievements')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0]).toHaveProperty('id');
      expect(response.body.data[0]).toHaveProperty('name');
      expect(response.body.data[0]).toHaveProperty('description');
    });
  });

  describe('Social Features', () => {
    let secondUserId;
    let secondUserToken;

    beforeEach(async () => {
      // Create second test user
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'Second',
          lastName: 'User',
          email: 'second@example.com',
          password: 'Password123!',
          dateOfBirth: '2000-01-01',
          location: 'Delhi',
          currentEducation: 'undergraduate'
        });

      secondUserToken = response.body.token;
      secondUserId = response.body.user.id;
    });

    test('Should follow another user', async () => {
      const response = await request(app)
        .post(`/api/social/follow/${secondUserId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User followed successfully');
    });

    test('Should get user connections', async () => {
      // Follow the second user first
      await request(app)
        .post(`/api/social/follow/${secondUserId}`)
        .set('Authorization', `Bearer ${authToken}`);

      const response = await request(app)
        .get('/api/social/connections')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('following');
      expect(response.body.data.following).toHaveLength(1);
    });

    test('Should get social feed', async () => {
      const response = await request(app)
        .get('/api/social/feed')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Forum System', () => {
    test('Should get forum categories', async () => {
      const response = await request(app)
        .get('/api/forum/categories')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('Should create a forum post', async () => {
      const response = await request(app)
        .post('/api/forum/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Forum Post',
          content: 'This is a test forum post content for testing purposes.',
          category: 'general-discussion',
          tags: ['test', 'discussion']
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe('Test Forum Post');
    });

    test('Should get forum posts', async () => {
      // Create a post first
      await request(app)
        .post('/api/forum/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Post',
          content: 'Test content',
          category: 'general-discussion'
        });

      const response = await request(app)
        .get('/api/forum/posts')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('posts');
      expect(Array.isArray(response.body.data.posts)).toBe(true);
    });
  });

  describe('Success Stories', () => {
    test('Should create a success story', async () => {
      const response = await request(app)
        .post('/api/success-stories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'My Career Transition Journey',
          careerTransition: {
            fromRole: 'Student',
            toRole: 'Software Developer'
          },
          industry: 'Technology',
          challenges: 'Finding the right learning path and getting practical experience was challenging.',
          solutions: 'I used online courses, built projects, and participated in coding bootcamps.',
          keyTakeaways: 'Consistency and practical application of knowledge is key to success.',
          advice: 'Start building projects early and network with professionals in your field.',
          timeframe: '6 months'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe('My Career Transition Journey');
    });

    test('Should get success stories', async () => {
      const response = await request(app)
        .get('/api/success-stories')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('stories');
      expect(Array.isArray(response.body.data.stories)).toBe(true);
    });

    test('Should get featured success stories', async () => {
      const response = await request(app)
        .get('/api/success-stories/featured')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Notification System', () => {
    test('Should get user notifications', async () => {
      const response = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('notifications');
      expect(response.body.data).toHaveProperty('unreadCount');
    });

    test('Should get unread notification count', async () => {
      const response = await request(app)
        .get('/api/notifications/unread-count')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('unreadCount');
      expect(typeof response.body.data.unreadCount).toBe('number');
    });

    test('Should get notification types', async () => {
      const response = await request(app)
        .get('/api/notifications/types')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Integration Tests', () => {
    test('Should award points and create notification for assessment completion', async () => {
      // Complete an assessment (simulate)
      await request(app)
        .post('/api/gamification/award-points')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actionType: 'ASSESSMENT_COMPLETED',
          points: 50,
          description: 'Completed personality assessment'
        });

      // Check if points were awarded
      const progressResponse = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(progressResponse.body.data.totalPoints).toBe(50);

      // Check if notification was created
      const notificationResponse = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${authToken}`);

      expect(notificationResponse.body.data.notifications.length).toBeGreaterThan(0);
    });

    test('Should handle complete user journey: signup → assessment → level up → badge', async () => {
      // User is already created in beforeEach

      // Complete multiple actions to level up
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/api/gamification/award-points')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            actionType: 'ASSESSMENT_COMPLETED',
            points: 40,
            description: `Assessment ${i + 1} completed`
          });
      }

      // Check final progress
      const progressResponse = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(progressResponse.body.data.totalPoints).toBe(120);
      expect(progressResponse.body.data.currentLevel).toBeGreaterThan(1);
    });
  });

  describe('Error Handling', () => {
    test('Should handle invalid award points request', async () => {
      const response = await request(app)
        .post('/api/gamification/award-points')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          // Missing required fields
          points: -10 // Invalid negative points
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Should handle unauthorized access', async () => {
      const response = await request(app)
        .get('/api/gamification/progress');
        // No authorization header

      expect(response.status).toBe(401);
    });

    test('Should handle non-existent user follow', async () => {
      const response = await request(app)
        .post('/api/social/follow/64a1b2c3d4e5f6789012345a') // Non-existent user ID
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Performance Tests', () => {
    test('Should handle leaderboard request efficiently', async () => {
      const startTime = Date.now();
      
      const response = await request(app)
        .get('/api/gamification/leaderboard')
        .set('Authorization', `Bearer ${authToken}`);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.status).toBe(200);
      expect(responseTime).toBeLessThan(1000); // Should respond within 1 second
    });

    test('Should handle multiple concurrent award points requests', async () => {
      const requests = [];
      
      for (let i = 0; i < 5; i++) {
        requests.push(
          request(app)
            .post('/api/gamification/award-points')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
              actionType: 'PROFILE_VIEWED',
              points: 5,
              description: `Concurrent test ${i}`
            })
        );
      }

      const responses = await Promise.all(requests);
      
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      // Check final points total
      const progressResponse = await request(app)
        .get('/api/gamification/progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(progressResponse.body.data.totalPoints).toBe(25); // 5 points × 5 requests
    });
  });
});

module.exports = {
  testSuite: 'Step 6: Gamification System',
  totalTests: 25,
  coverage: [
    'Gamification Progress System',
    'Leaderboard System', 
    'Social Features',
    'Forum System',
    'Success Stories',
    'Notification System',
    'Integration Tests',
    'Error Handling',
    'Performance Tests'
  ]
};