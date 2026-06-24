import { registerSchema, loginSchema, sendMessageSchema } from '../../utils/validators';

describe('registerSchema', () => {
  it('should accept valid registration data', () => {
    const data = { username: 'testuser', email: 'test@test.com', password: 'Password123' };
    const result = registerSchema.parse(data);
    expect(result).toEqual(data);
  });

  it('should reject short username', () => {
    expect(() => registerSchema.parse({ username: 'ab', email: 'test@test.com', password: 'Password123' })).toThrow();
  });

  it('should reject invalid email', () => {
    expect(() => registerSchema.parse({ username: 'testuser', email: 'invalid', password: 'Password123' })).toThrow();
  });

  it('should reject weak password', () => {
    expect(() => registerSchema.parse({ username: 'testuser', email: 'test@test.com', password: 'weak' })).toThrow();
  });

  it('should reject password without uppercase', () => {
    expect(() => registerSchema.parse({ username: 'testuser', email: 'test@test.com', password: 'password123' })).toThrow();
  });

  it('should reject password without number', () => {
    expect(() => registerSchema.parse({ username: 'testuser', email: 'test@test.com', password: 'Password' })).toThrow();
  });
});

describe('loginSchema', () => {
  it('should accept valid login data', () => {
    const data = { email: 'test@test.com', password: 'Password123' };
    const result = loginSchema.parse(data);
    expect(result).toEqual(data);
  });

  it('should reject empty password', () => {
    expect(() => loginSchema.parse({ email: 'test@test.com', password: '' })).toThrow();
  });
});

describe('sendMessageSchema', () => {
  it('should accept text message', () => {
    const data = { content: 'Hello' };
    const result = sendMessageSchema.parse(data);
    expect(result).toEqual(data);
  });

  it('should accept media message without content', () => {
    const data = { mediaUrl: 'https://example.com/image.jpg', messageType: 'image' };
    const result = sendMessageSchema.parse(data);
    expect(result).toEqual(data);
  });

  it('should reject empty message', () => {
    expect(() => sendMessageSchema.parse({})).toThrow();
  });

  it('should reject overly long content', () => {
    expect(() => sendMessageSchema.parse({ content: 'a'.repeat(5001) })).toThrow();
  });
});
