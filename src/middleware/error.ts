import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { ApiResponseHelper } from '@/utils/response';
import logger from '@/utils/logger';
import env from '@/config/env';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const createError = (message: string, statusCode = 500, isOperational = true): AppError => {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = isOperational;
  return error;
};

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.error('Error caught by error handler:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
  });

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        ApiResponseHelper.conflict(res, 'Resource already exists');
        return;
      case 'P2025':
        ApiResponseHelper.notFound(res, 'Resource not found');
        return;
      case 'P2003':
        ApiResponseHelper.error(res, 'Foreign key constraint failed', 400);
        return;
      default:
        ApiResponseHelper.internalError(res, 'Database error');
        return;
    }
  }

  // Handle Prisma validation errors
  if (error instanceof Prisma.PrismaClientValidationError) {
    ApiResponseHelper.validationError(res, 'Database validation failed');
    return;
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const errors = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
    }));
    ApiResponseHelper.validationError(res, 'Validation failed', errors);
    return;
  }

  // Handle Multer errors
  if (error.message.includes('File too large')) {
    ApiResponseHelper.error(res, 'File size too large', 413);
    return;
  }

  if (error.message.includes('Only image files')) {
    ApiResponseHelper.error(res, 'Invalid file type. Only images are allowed', 400);
    return;
  }

  // Handle custom app errors
  const appError = error as AppError;
  if (appError.statusCode && appError.isOperational) {
    ApiResponseHelper.error(res, appError.message, appError.statusCode);
    return;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    ApiResponseHelper.unauthorized(res, 'Invalid token');
    return;
  }

  if (error.name === 'TokenExpiredError') {
    ApiResponseHelper.unauthorized(res, 'Token expired');
    return;
  }

  // Default error response
  const message = env.NODE_ENV === 'production' 
    ? 'Something went wrong' 
    : error.message;

  ApiResponseHelper.internalError(res, message);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  ApiResponseHelper.notFound(res, `Route ${req.method} ${req.path} not found`);
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
