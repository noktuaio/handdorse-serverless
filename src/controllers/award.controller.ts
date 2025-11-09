import { Response } from 'express';
import { AwardService } from '@/services/award.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class AwardController {
  static getAwards = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { page, limit, animalId, dateFrom, dateTo } = req.query as any;

    const { awards, total } = await AwardService.getAwards(
      req.user.id,
      {
        animalId,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
      },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 10 }
    );

    ApiResponseHelper.paginated(
      res,
      awards,
      parseInt(page) || 1,
      parseInt(limit) || 10,
      total
    );
  });

  static getAwardsByAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId } = req.params;

    const awards = await AwardService.getAwardsByAnimal(animalId, req.user.id);

    ApiResponseHelper.success(res, awards);
  });

  static countAwardsByAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId } = req.params;

    const result = await AwardService.countAwardsByAnimal(animalId, req.user.id);

    ApiResponseHelper.success(res, result);
  });

  static createAward = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId, title, description, date, position, location } = req.body;

    const award = await AwardService.createAward(req.user.id, {
      animalId,
      title,
      description,
      date: new Date(date),
      position,
      location,
    });

    ApiResponseHelper.created(res, award, 'Award created successfully');
  });

  static updateAward = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const { title, description, date, position, location } = req.body;

    const award = await AwardService.updateAward(id, req.user.id, {
      title,
      description,
      date: date ? new Date(date) : undefined,
      position,
      location,
    });

    ApiResponseHelper.success(res, award, 'Award updated successfully');
  });

  static deleteAward = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    await AwardService.deleteAward(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Award deleted successfully');
  });

  static getAwardsDebug = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const debugInfo = await AwardService.getAwardsDebug(req.user.id);

    ApiResponseHelper.success(res, debugInfo);
  });
}
