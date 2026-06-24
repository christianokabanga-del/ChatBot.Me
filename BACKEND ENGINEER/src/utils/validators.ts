import { z } from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  displayName: z.string().max(50).optional(),
  bio: z.string().max(200).optional(),
  avatar: z.string().url().optional(),
});

export const settingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  notifications: z.boolean().optional(),
  soundEnabled: z.boolean().optional(),
});

export const searchSchema = z.object({
  q: z.string().min(1, 'Search query is required'),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export const sendMessageSchema = z
  .object({
    content: z.string().max(5000).optional(),
    messageType: z.enum(['text', 'image', 'video', 'audio', 'file', 'system']).optional(),
    mediaUrl: z.string().url().optional(),
    mediaPublicId: z.string().optional(),
    replyTo: z.string().optional(),
  })
  .refine((data) => data.content || data.mediaUrl, {
    message: 'Either content or mediaUrl is required',
  });

export const editMessageSchema = z.object({
  content: z.string().max(5000).min(1, 'Content cannot be empty'),
});

export const createConversationSchema = z.object({
  recipientId: z.string().min(1, 'Recipient is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export const blockUserSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password is required for confirmation'),
});
