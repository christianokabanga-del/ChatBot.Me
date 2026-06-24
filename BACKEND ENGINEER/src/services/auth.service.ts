import crypto from 'crypto';
import User from '../models/User';
import { hashPassword, comparePassword } from '../utils/hashPassword';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/generateToken';
import AppError from '../utils/AppError';

export const registerUser = async (username: string, email: string, password: string) => {
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    if (existingUser.email === email) {
      throw new AppError('Email already in use', 409);
    }
    throw new AppError('Username already taken', 409);
  }

  const hashedPw = await hashPassword(password);
  const emailVerificationToken = crypto.randomBytes(32).toString('hex');

  const user = await User.create({
    username,
    email,
    password: hashedPw,
    displayName: username,
    emailVerificationToken,
  });

  // In production, send email here
  console.log(`Verification token for ${email}: ${emailVerificationToken}`);

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
    },
    message: 'Registration successful. Please verify your email.',
  };
};

export const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = generateAccessToken({ userId: user._id.toString(), email: user.email });
  const refreshToken = generateRefreshToken({ userId: user._id.toString() });

  user.refreshToken = refreshToken;
  await user.save();

  return {
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
      avatar: user.avatar,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
};

export const refreshAccessToken = async (token: string) => {
  let decoded: { userId: string };
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new AppError('Invalid refresh token', 401);
  }

  const newAccessToken = generateAccessToken({ userId: user._id.toString(), email: user.email });
  const newRefreshToken = generateRefreshToken({ userId: user._id.toString() });

  user.refreshToken = newRefreshToken;
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logoutUser = async (userId: string) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null, isOnline: false, lastSeen: new Date() });
};

export const verifyEmail = async (token: string) => {
  const user = await User.findOne({ emailVerificationToken: token });
  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  user.isVerified = true;
  user.emailVerificationToken = null;
  await user.save();

  return { message: 'Email verified successfully' };
};

export const resendVerification = async (email: string) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.isVerified) {
    throw new AppError('Email already verified', 400);
  }

  const emailVerificationToken = crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken = emailVerificationToken;
  await user.save();

  console.log(`New verification token for ${email}: ${emailVerificationToken}`);

  return { message: 'Verification email resent' };
};

export const forgotPassword = async (email: string) => {
  const user = await User.findOne({ email });
  if (!user) {
    return { message: 'If an account with that email exists, a password reset link has been sent.' };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  console.log(`Password reset token for ${email}: ${resetToken}`);

  return { message: 'If an account with that email exists, a password reset link has been sent.' };
};

export const resetPassword = async (token: string, newPassword: string) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = await hashPassword(newPassword);
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  user.refreshToken = null;
  await user.save();

  return { message: 'Password reset successful' };
};
