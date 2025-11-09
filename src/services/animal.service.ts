import { Animal, Prisma } from '@prisma/client';
import prisma from '@/config/database';
import { createError } from '@/middleware/error';
import { AnimalFilters, PaginationParams } from '@/types';
import { FileService } from './file.service';
import env from '@/config/env';

export class AnimalService {
  static async getAnimals(
    userId: string,
    filters: AnimalFilters = {},
    pagination: PaginationParams = {}
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.AnimalWhereInput = {
      userId,
    };

    if (filters.breedId) {
      where.breedId = filters.breedId;
    }

    if (filters.sex) {
      where.sex = filters.sex;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { father: { contains: filters.search, mode: 'insensitive' } },
        { mother: { contains: filters.search, mode: 'insensitive' } },
        { progeny: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [animals, total] = await Promise.all([
      prisma.animal.findMany({
        where,
        include: {
          breed: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.animal.count({ where }),
    ]);

    // Format photo URLs
    const formattedAnimals = animals.map(animal => this.formatAnimalPhotos(animal));

    return { animals: formattedAnimals, total };
  }

  static async getAnimalById(animalId: string, userId: string) {
    const animal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
      include: {
        breed: true,
        treatments: {
          include: {
            treatmentType: true,
          },
          orderBy: { date: 'desc' },
        },
        reproductions: {
          include: {
            reproductionType: true,
          },
          orderBy: { date: 'desc' },
        },
        awards: {
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    return this.formatAnimalPhotos(animal);
  }

  static async createAnimal(
    userId: string,
    data: {
      name: string;
      breedId: string;
      sex: 'male' | 'female';
      birthDate?: Date;
      father?: string;
      mother?: string;
      progeny?: string;
    },
    photos?: Express.Multer.File[]
  ) {
    let photoUrls: string[] = [];

    if (photos && photos.length > 0) {
      photoUrls = await FileService.saveAnimalPhotos(photos);
    }

    const animal = await prisma.animal.create({
      data: {
        ...data,
        userId,
        photos: photoUrls,
      },
      include: {
        breed: true,
      },
    });

    return this.formatAnimalPhotos(animal);
  }

  static async updateAnimal(
    animalId: string,
    userId: string,
    data: {
      name?: string;
      breedId?: string;
      sex?: 'male' | 'female';
      birthDate?: Date;
      father?: string;
      mother?: string;
      progeny?: string;
    },
    photos?: Express.Multer.File[]
  ) {
    // Check if animal exists and belongs to user
    const existingAnimal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
    });

    if (!existingAnimal) {
      throw createError('Animal not found', 404);
    }

    let photoUrls = existingAnimal.photos;

    if (photos && photos.length > 0) {
      const newPhotoUrls = await FileService.saveAnimalPhotos(photos);
      photoUrls = [...photoUrls, ...newPhotoUrls];
    }

    const animal = await prisma.animal.update({
      where: { id: animalId },
      data: {
        ...data,
        photos: photoUrls,
      },
      include: {
        breed: true,
      },
    });

    return this.formatAnimalPhotos(animal);
  }

  static async deleteAnimal(animalId: string, userId: string): Promise<void> {
    // Check if animal exists and belongs to user
    const animal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    // Delete associated files
    if (animal.photos.length > 0) {
      await FileService.deleteAnimalPhotos(animal.photos);
    }

    // Delete animal (cascade will handle related records)
    await prisma.animal.delete({
      where: { id: animalId },
    });
  }

  static async uploadPhotos(
    animalId: string,
    userId: string,
    photos: Express.Multer.File[]
  ) {
    // Check if animal exists and belongs to user
    const animal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    const newPhotoUrls = await FileService.saveAnimalPhotos(photos);
    const updatedPhotos = [...animal.photos, ...newPhotoUrls];

    const updatedAnimal = await prisma.animal.update({
      where: { id: animalId },
      data: { photos: updatedPhotos },
      include: { breed: true },
    });

    return this.formatAnimalPhotos(updatedAnimal);
  }

  static async removePhoto(animalId: string, userId: string, photoUrl: string) {
    // Check if animal exists and belongs to user
    const animal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    if (!animal.photos.includes(photoUrl)) {
      throw createError('Photo not found', 404);
    }

    // Remove photo from filesystem
    await FileService.deleteAnimalPhotos([photoUrl]);

    // Update animal photos
    const updatedPhotos = animal.photos.filter(photo => photo !== photoUrl);

    const updatedAnimal = await prisma.animal.update({
      where: { id: animalId },
      data: { photos: updatedPhotos },
      include: { breed: true },
    });

    return this.formatAnimalPhotos(updatedAnimal);
  }

  private static formatAnimalPhotos(animal: any) {
    const formattedPhotos = animal.photos.map((photo: string) => {
      // If already a full URL, return as is
      if (photo.startsWith('http')) {
        return photo;
      }
      
      // Generate full URL
      return `${env.APP_URL}/uploads/animals/${photo}`;
    });

    return {
      ...animal,
      photos: formattedPhotos,
      coverPhotoUrl: formattedPhotos[0] || null,
    };
  }
}
