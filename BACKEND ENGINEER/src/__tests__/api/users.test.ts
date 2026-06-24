import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../app';
import User from '../../models/User';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('User API', () => {
  let accessToken: string;
  let secondUserId: string;
  let secondUserToken: string;

  beforeAll(async () => {
    // Register main user
    await request(app)
      .post('/api/auth/register')
      .send({ username: 'mainuser', email: 'main@test.com', password: 'Password123' });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'main@test.com', password: 'Password123' });

    accessToken = loginRes.body.data.accessToken;

    // Register second user
    await request(app)
      .post('/api/auth/register')
      .send({ username: 'seconduser', email: 'second@test.com', password: 'Password123' });

    const secondLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'second@test.com', password: 'Password123' });

    secondUserToken = secondLogin.body.data.accessToken;
    secondUserId = secondLogin.body.data.user._id;
  });

  describe('GET /api/users/me', () => {
    it('should return current user', async () => {
      const res = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.username).toBe('mainuser');
    });
  });

  describe('PUT /api/users/me', () => {
    it('should update user profile', async () => {
      const res = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ displayName: 'Main User', bio: 'Hello there' });

      expect(res.status).toBe(200);
      expect(res.body.data.displayName).toBe('Main User');
      expect(res.body.data.bio).toBe('Hello there');
    });
  });

  describe('GET /api/users/search', () => {
    it('should search users', async () => {
      const res = await request(app)
        .get('/api/users/search?q=second')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('should return empty for non-matching query', async () => {
      const res = await request(app)
        .get('/api/users/search?q=zzzzzz')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });
  });

  describe('PATCH /api/users/me/settings', () => {
    it('should update user settings', async () => {
      const res = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ theme: 'dark', notifications: false });

      expect(res.status).toBe(200);
      expect(res.body.data.settings.theme).toBe('dark');
      expect(res.body.data.settings.notifications).toBe(false);
    });
  });

  describe('POST /api/users/block/:userId', () => {
    it('should block a user', async () => {
      const res = await request(app)
        .post(`/api/users/block/${secondUserId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.message).toBe('User blocked');
    });

    it('should block idempotently', async () => {
      const res = await request(app)
        .post(`/api/users/block/${secondUserId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/users/me/blocked', () => {
    it('should return blocked users', async () => {
      const res = await request(app)
        .get('/api/users/me/blocked')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('DELETE /api/users/block/:userId', () => {
    it('should unblock a user', async () => {
      const res = await request(app)
        .delete(`/api/users/block/${secondUserId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.message).toBe('User unblocked');
    });
  });
});
