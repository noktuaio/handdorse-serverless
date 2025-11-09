import { Response } from 'express';
import { TreatmentService } from '@/services/treatment.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class TreatmentController {
  static getTreatments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { page, limit, animalId, treatmentTypeId, dateFrom, dateTo } = req.query as any;

    const { treatments, total } = await TreatmentService.getTreatments(
      req.user.id,
      {
        animalId,
        treatmentTypeId,
        dateFrom: dateFrom ? new Date(dateFrom) : undefined,
        dateTo: dateTo ? new Date(dateTo) : undefined,
      },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 10 }
    );

    ApiResponseHelper.paginated(
      res,
      treatments,
      parseInt(page) || 1,
      parseInt(limit) || 10,
      total
    );
  });

  static getTreatmentsByAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId } = req.params;

    const treatments = await TreatmentService.getTreatmentsByAnimal(animalId, req.user.id);

    ApiResponseHelper.success(res, treatments);
  });

  static createTreatment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { animalId, treatmentTypeId, date, notes } = req.body;

    const treatment = await TreatmentService.createTreatment(req.user.id, {
      animalId,
      treatmentTypeId,
      date: new Date(date),
      notes,
    });

    ApiResponseHelper.created(res, treatment, 'Treatment created successfully');
  });

  static createTreatmentForAllAnimals = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { treatmentTypeId, date, notes } = req.body;

    const result = await TreatmentService.createTreatmentForAllAnimals(req.user.id, {
      treatmentTypeId,
      date: new Date(date),
      notes,
    });

    ApiResponseHelper.created(res, result, 'Treatment applied to all animals successfully');
  });

  static updateTreatment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const { treatmentTypeId, date, notes } = req.body;

    const treatment = await TreatmentService.updateTreatment(id, req.user.id, {
      treatmentTypeId,
      date: date ? new Date(date) : undefined,
      notes,
    });

    ApiResponseHelper.success(res, treatment, 'Treatment updated successfully');
  });

  static deleteTreatment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    await TreatmentService.deleteTreatment(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Treatment deleted successfully');
  });

  static getTreatmentTypes = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const treatmentTypes = await TreatmentService.getTreatmentTypes();

    ApiResponseHelper.success(res, treatmentTypes);
  });
}
