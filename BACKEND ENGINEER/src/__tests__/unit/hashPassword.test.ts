import { hashPassword, comparePassword } from '../../utils/hashPassword';

describe('hashPassword', () => {
  it('should hash a password', async () => {
    const hash = await hashPassword('Password123');
    expect(hash).toBeDefined();
    expect(hash).not.toBe('Password123');
  });

  it('should produce different hashes for same password', async () => {
    const hash1 = await hashPassword('Password123');
    const hash2 = await hashPassword('Password123');
    expect(hash1).not.toBe(hash2);
  });
});

describe('comparePassword', () => {
  it('should return true for matching password', async () => {
    const hash = await hashPassword('Password123');
    const match = await comparePassword('Password123', hash);
    expect(match).toBe(true);
  });

  it('should return false for non-matching password', async () => {
    const hash = await hashPassword('Password123');
    const match = await comparePassword('WrongPassword', hash);
    expect(match).toBe(false);
  });
});
