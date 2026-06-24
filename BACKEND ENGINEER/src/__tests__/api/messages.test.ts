import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../app';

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

describe('Conversations & Messages API', () => {
  let user1Token: string;
  let user2Token: string;
  let user1Id: string;
  let user2Id: string;
  let conversationId: string;

  beforeAll(async () => {
    // Register users
    await request(app)
      .post('/api/auth/register')
      .send({ username: 'user1', email: 'user1@test.com', password: 'Password123' });

    await request(app)
      .post('/api/auth/register')
      .send({ username: 'user2', email: 'user2@test.com', password: 'Password123' });

    const login1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user1@test.com', password: 'Password123' });

    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user2@test.com', password: 'Password123' });

    user1Token = login1.body.data.accessToken;
    user2Token = login2.body.data.accessToken;
    user1Id = login1.body.data.user._id;
    user2Id = login2.body.data.user._id;
  });

  describe('POST /api/conversations/dm', () => {
    it('should create a DM conversation', async () => {
      const res = await request(app)
        .post('/api/conversations/dm')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ recipientId: user2Id });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isGroup).toBe(false);
      conversationId = res.body.data._id;
    });

    it('should return existing conversation instead of creating duplicate', async () => {
      const res = await request(app)
        .post('/api/conversations/dm')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ recipientId: user2Id });

      expect(res.status).toBe(201);
      expect(res.body.data._id).toBe(conversationId);
    });
  });

  describe('POST /api/conversations/:conversationId/messages', () => {
    it('should send a text message', async () => {
      const res = await request(app)
        .post(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Hello from user1!' });

      expect(res.status).toBe(201);
      expect(res.body.data.content).toBe('Hello from user1!');
    });

    it('should reject message from non-participant', async () => {
      // Register third user
      await request(app)
        .post('/api/auth/register')
        .send({ username: 'user3', email: 'user3@test.com', password: 'Password123' });

      const login3 = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user3@test.com', password: 'Password123' });

      const res = await request(app)
        .post(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${login3.body.data.accessToken}`)
        .send({ content: 'Should fail' });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/conversations', () => {
    it('should fetch conversations list', async () => {
      const res = await request(app)
        .get('/api/conversations')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/conversations/:conversationId/messages', () => {
    it('should fetch messages', async () => {
      const res = await request(app)
        .get(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.pagination).toBeDefined();
    });
  });

  describe('PUT /api/conversations/:conversationId/messages/:messageId', () => {
    it('should edit own message', async () => {
      const msgRes = await request(app)
        .post(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Edit me' });

      const res = await request(app)
        .put(`/api/conversations/${conversationId}/messages/${msgRes.body.data._id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Edited!' });

      expect(res.status).toBe(200);
      expect(res.body.data.content).toBe('Edited!');
      expect(res.body.data.edited).toBe(true);
    });
  });

  describe('POST /api/conversations/:conversationId/read', () => {
    it('should mark messages as read', async () => {
      const res = await request(app)
        .post(`/api/conversations/${conversationId}/read`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.status).toBe(200);
    });
  });

  describe('DELETE /api/conversations/:conversationId/messages/:messageId', () => {
    it('should delete message for sender', async () => {
      const msgRes = await request(app)
        .post(`/api/conversations/${conversationId}/messages`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ content: 'Delete me' });

      const res = await request(app)
        .delete(`/api/conversations/${conversationId}/messages/${msgRes.body.data._id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .query({ mode: 'sender' });

      expect(res.status).toBe(200);
    });
  });
});
