import { Request } from 'express';
import { User } from '@prisma/client';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export interface JWTPayload {
  userId: string;
  email: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface FileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

export interface AnimalFilters {
  breedId?: string;
  sex?: 'male' | 'female';
  search?: string;
}

export interface TreatmentFilters {
  animalId?: string;
  treatmentTypeId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface ReproductionFilters {
  animalId?: string;
  reproductionTypeId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface AwardFilters {
  animalId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface FinanceFilters {
  type?: 'income' | 'expense';
  dateFrom?: Date;
  dateTo?: Date;
}
