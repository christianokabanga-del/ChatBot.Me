describe('generateToken', () => {
  let generateAccessToken: any;
  let generateRefreshToken: any;
  let verifyAccessToken: any;
  let verifyRefreshToken: any;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-jwt-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

    jest.isolateModules(() => {
      const mod = require('../../utils/generateToken');
      generateAccessToken = mod.generateAccessToken;
      generateRefreshToken = mod.generateRefreshToken;
      verifyAccessToken = mod.verifyAccessToken;
      verifyRefreshToken = mod.verifyRefreshToken;
    });
  });

  it('should generate an access token', () => {
    const token = generateAccessToken({ userId: '123', email: 'test@test.com' });
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });

  it('should generate a refresh token', () => {
    const token = generateRefreshToken({ userId: '123' });
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });

  it('should verify an access token', () => {
    const payload = { userId: '123', email: 'test@test.com' };
    const token = generateAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe('123');
    expect(decoded.email).toBe('test@test.com');
  });

  it('should verify a refresh token', () => {
    const payload = { userId: '123' };
    const token = generateRefreshToken(payload);
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe('123');
  });

  it('should throw on invalid access token', () => {
    expect(() => verifyAccessToken('invalid-token')).toThrow();
  });

  it('should throw on invalid refresh token', () => {
    expect(() => verifyRefreshToken('invalid-token')).toThrow();
  });
});
