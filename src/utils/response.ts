import { Response } from 'express';
import { ApiResponse, PaginatedResponse } from '@/types';

export class ApiResponseHelper {
  static success<T>(res: Response, data: T, message?: string, statusCode = 200): Response {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
    };
    return res.status(statusCode).json(response);
  }

  static error(res: Response, message: string, statusCode = 400, error?: string): Response {
    const response: ApiResponse = {
      success: false,
      message,
      error,
    };
    return res.status(statusCode).json(response);
  }

  static paginated<T>(
    res: Response,
    data: T[],
    page: number,
    limit: number,
    total: number,
    message?: string
  ): Response {
    const totalPages = Math.ceil(total / limit);
    
    const response: ApiResponse<PaginatedResponse<T>> = {
      success: true,
      data: {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
      message,
    };
    
    return res.status(200).json(response);
  }

  static created<T>(res: Response, data: T, message = 'Resource created successfully'): Response {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response, message = 'Operation completed successfully'): Response {
    return res.status(204).json({ success: true, message });
  }

  static notFound(res: Response, message = 'Resource not found'): Response {
    return this.error(res, message, 404);
  }

  static unauthorized(res: Response, message = 'Unauthorized'): Response {
    return this.error(res, message, 401);
  }

  static forbidden(res: Response, message = 'Forbidden'): Response {
    return this.error(res, message, 403);
  }

  static conflict(res: Response, message = 'Resource already exists'): Response {
    return this.error(res, message, 409);
  }

  static validationError(res: Response, message = 'Validation failed', errors?: any): Response {
    return this.error(res, message, 422, errors);
  }

  static internalError(res: Response, message = 'Internal server error'): Response {
    return this.error(res, message, 500);
  }
}
