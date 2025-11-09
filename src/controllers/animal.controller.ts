import { Response } from 'express';
import { AnimalService } from '@/services/animal.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class AnimalController {
  static getAnimals = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { page, limit, breedId, sex, search } = req.query as any;

    const { animals, total } = await AnimalService.getAnimals(
      req.user.id,
      { breedId, sex, search },
      { page: parseInt(page) || 1, limit: parseInt(limit) || 10 }
    );

    ApiResponseHelper.paginated(
      res,
      animals,
      parseInt(page) || 1,
      parseInt(limit) || 10,
      total
    );
  });

  static getAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    const animal = await AnimalService.getAnimalById(id, req.user.id);

    ApiResponseHelper.success(res, animal);
  });

  static createAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { name, breedId, sex, birthDate, father, mother, progeny } = req.body;
    const photos = req.files as Express.Multer.File[];

    const animal = await AnimalService.createAnimal(
      req.user.id,
      {
        name,
        breedId,
        sex,
        birthDate: birthDate ? new Date(birthDate) : undefined,
        father,
        mother,
        progeny,
      },
      photos
    );

    ApiResponseHelper.created(res, animal, 'Animal created successfully');
  });

  static updateAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const { name, breedId, sex, birthDate, father, mother, progeny } = req.body;
    const photos = req.files as Express.Multer.File[];

    const animal = await AnimalService.updateAnimal(
      id,
      req.user.id,
      {
        name,
        breedId,
        sex,
        birthDate: birthDate ? new Date(birthDate) : undefined,
        father,
        mother,
        progeny,
      },
      photos
    );

    ApiResponseHelper.success(res, animal, 'Animal updated successfully');
  });

  static deleteAnimal = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;

    await AnimalService.deleteAnimal(id, req.user.id);

    ApiResponseHelper.success(res, null, 'Animal deleted successfully');
  });

  static uploadPhotos = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const photos = req.files as Express.Multer.File[];

    if (!photos || photos.length === 0) {
      return ApiResponseHelper.error(res, 'No photos provided');
    }

    const animal = await AnimalService.uploadPhotos(id, req.user.id, photos);

    ApiResponseHelper.success(res, animal, 'Photos uploaded successfully');
  });

  static removePhoto = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { id } = req.params;
    const { photoUrl } = req.body;

    if (!photoUrl) {
      return ApiResponseHelper.error(res, 'Photo URL is required');
    }

    const animal = await AnimalService.removePhoto(id, req.user.id, photoUrl);

    ApiResponseHelper.success(res, animal, 'Photo removed successfully');
  });
}
