import { Request, Response } from 'express';
import * as userService from '../services/user.service';
import ApiResponse from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getCurrentUser(req.user!._id.toString());
  ApiResponse.success(res, user);
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateProfile(req.user!._id.toString(), req.body);
  ApiResponse.success(res, user);
});

export const searchUsers = asyncHandler(async (req: Request, res: Response) => {
  const q = (req.query.q as string) || '';
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await userService.searchUsers(q, page, limit, req.user!._id.toString());
  ApiResponse.paginated(res, result.users, result.totalCount, result.page, result.limit);
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateSettings(req.user!._id.toString(), req.body);
  ApiResponse.success(res, user);
});

export const blockUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.params.userId as string;
  await userService.blockUser(req.user!._id.toString(), userId);
  ApiResponse.success(res, { message: 'User blocked' });
});

export const unblockUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.params.userId as string;
  await userService.unblockUser(req.user!._id.toString(), userId);
  ApiResponse.success(res, { message: 'User unblocked' });
});

export const getBlockedUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await userService.getBlockedUsers(req.user!._id.toString(), page, limit);
  ApiResponse.paginated(res, result.blockedUsers, result.totalCount, result.page, result.limit);
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  const { password } = req.body;
  await userService.deleteAccount(req.user!._id.toString(), password);
  ApiResponse.success(res, { message: 'Account deleted' });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getCurrentUser(req.params.userId as string);
  const publicProfile = {
    _id: user._id,
    username: user.username,
    displayName: user.displayName,
    avatar: user.avatar,
    bio: user.bio,
    isOnline: user.isOnline,
    lastSeen: user.lastSeen,
    status: user.status,
  };
  ApiResponse.success(res, publicProfile);
});
