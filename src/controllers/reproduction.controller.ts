import { Response } from 'express';
import { ReproductionService } from '@/services/reproduction.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class ReproductionController {
  static getReproductions = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { page, limit, animalId, reproductionTypeId, dateFrom, dateTo } = req.query as any;

    const { reproductions, total } = await ReproductionService.getReproductions(
      req.user.id,
      {
        animalId,
        reproductionTypeId,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
      },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 10 }
    );

    ApiResponseHelper.paginated(
      res,
      reproductions,
      parseInt(page) || 1,
      parseInt(limit) || 10,
      total
    );
  });

  static getReproductionsByAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId } = req.params;

    const reproductions = await ReproductionService.getReproductionsByAnimal(animalId, req.user.id);

    ApiResponseHelper.success(res, reproductions);
  });

  static createReproduction = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const {
      animalId,
      reproductionTypeId,
      date,
      stallion,
      mare,
      expectedDate,
      actualDate,
      notes,
    } = req.body;

    const reproduction = await ReproductionService.createReproduction(req.user.id, {
      animalId,
      reproductionTypeId,
      date: new Date(date),
      stallion,
      mare,
      expectedDate: expectedDate ? new Date(expectedDate) : undefined,
      actualDate: actualDate ? new Date(actualDate) : undefined,
      notes,
    });

    ApiResponseHelper.created(res, reproduction, 'Reproduction created successfully');
  });

  static updateReproduction = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const {
      reproductionTypeId,
      date,
      stallion,
      mare,
      expectedDate,
      actualDate,
      notes,
    } = req.body;

    const reproduction = await ReproductionService.updateReproduction(id, req.user.id, {
      reproductionTypeId,
      date: date ? new Date(date) : undefined,
      stallion,
      mare,
      expectedDate: expectedDate ? new Date(expectedDate) : undefined,
      actualDate: actualDate ? new Date(actualDate) : undefined,
      notes,
    });

    ApiResponseHelper.success(res, reproduction, 'Reproduction updated successfully');
  });

  static deleteReproduction = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    await ReproductionService.deleteReproduction(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Reproduction deleted successfully');
  });

  static getReproductionTypes = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const reproductionTypes = await ReproductionService.getReproductionTypes();

    ApiResponseHelper.success(res, reproductionTypes);
  });
}
