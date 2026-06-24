import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import ApiResponse from '../utils/ApiResponse';

const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.statusCode);
  }

  if (err.name === 'ValidationError') {
    return ApiResponse.error(res, err.message, 400);
  }

  if (err.name === 'CastError') {
    return ApiResponse.error(res, 'Resource not found', 404);
  }

  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue)[0];
    return ApiResponse.error(res, `Duplicate value for ${field}`, 409);
  }

  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.error(res, 'Invalid token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return ApiResponse.error(res, 'Token expired', 401);
  }

  console.error('Unhandled error:', err);

  return ApiResponse.error(res, 'Internal server error', 500);
};

export default errorHandler;
