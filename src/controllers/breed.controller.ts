import { Response } from 'express';
import { BreedService } from '@/services/breed.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class BreedController {
  static getBreeds = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const breeds = await BreedService.getBreeds();

    ApiResponseHelper.success(res, breeds);
  });

  static getBreed = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    const breed = await BreedService.getBreedById(id);

    if (!breed) {
      return ApiResponseHelper.notFound(res, 'Breed not found');
    }

    ApiResponseHelper.success(res, breed);
  });
}
