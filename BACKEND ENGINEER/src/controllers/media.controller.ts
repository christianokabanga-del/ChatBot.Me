import { Request, Response } from 'express';
import * as mediaService from '../services/media.service';
import ApiResponse from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';
import AppError from '../utils/AppError';

export const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const result = await mediaService.uploadFile(req.file);
  ApiResponse.success(res, result, 201);
});

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const result = await mediaService.uploadUserAvatar(req.file, req.user!._id.toString());
  ApiResponse.success(res, result, 201);
});

export const uploadGroupAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const groupId = req.params.groupId as string;
  const result = await mediaService.uploadGroupAvatar(req.file, groupId, req.user!._id.toString());
  ApiResponse.success(res, result, 201);
});

export const deleteMedia = asyncHandler(async (req: Request, res: Response) => {
  const publicId = req.params.publicId as string;
  const result = await mediaService.deleteMedia(publicId, req.user!._id.toString());
  ApiResponse.success(res, result);
});
