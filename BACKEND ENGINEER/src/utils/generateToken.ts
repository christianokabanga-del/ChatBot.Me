import jwt, { SignOptions } from 'jsonwebtoken';
import env from '../config/env';

export const generateAccessToken = (payload: { userId: string; email: string }): string => {
  const options: SignOptions = { expiresIn: env.ACCESS_TOKEN_EXPIRY as any };
  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const generateRefreshToken = (payload: { userId: string }): string => {
  const options: SignOptions = { expiresIn: env.REFRESH_TOKEN_EXPIRY as any };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, options);
};

export const verifyAccessToken = (token: string): { userId: string; email: string } => {
  return jwt.verify(token, env.JWT_SECRET) as { userId: string; email: string };
};

export const verifyRefreshToken = (token: string): { userId: string } => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string };
};
