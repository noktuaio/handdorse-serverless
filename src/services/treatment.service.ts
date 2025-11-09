import { Treatment, Prisma } from '@prisma/client';
import prisma from '@/config/database';
import { createError } from '@/middleware/error';
import { TreatmentFilters, PaginationParams } from '@/types';

export class TreatmentService {
  static async getTreatments(
    userId: string,
    filters: TreatmentFilters = {},
    pagination: PaginationParams = {}
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.TreatmentWhereInput = {
      animal: {
        userId,
      },
    };

    if (filters.animalId) {
      where.animalId = filters.animalId;
    }

    if (filters.treatmentTypeId) {
      where.treatmentTypeId = filters.treatmentTypeId;
    }

    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) {
        where.date.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.date.lte = filters.dateTo;
      }
    }

    const [treatments, total] = await Promise.all([
      prisma.treatment.findMany({
        where,
        include: {
          animal: {
            select: {
              id: true,
              name: true,
            },
          },
          treatmentType: true,
        },
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      prisma.treatment.count({ where }),
    ]);

    return { treatments, total };
  }

  static async getTreatmentsByAnimal(animalId: string, userId: string) {
    // Verify animal belongs to user
    const animal = await prisma.animal.findFirst({
      where: {
        id: animalId,
        userId,
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    const treatments = await prisma.treatment.findMany({
      where: { animalId },
      include: {
        treatmentType: true,
      },
      orderBy: { date: 'desc' },
    });

    return treatments;
  }

  static async createTreatment(
    userId: string,
    data: {
      animalId: string;
      treatmentTypeId: string;
      date: Date;
      notes?: string;
    }
  ) {
    // Verify animal belongs to user
    const animal = await prisma.animal.findFirst({
      where: {
        id: data.animalId,
        userId,
      },
    });

    if (!animal) {
      throw createError('Animal not found', 404);
    }

    // Verify treatment type exists
    const treatmentType = await prisma.treatmentType.findUnique({
      where: { id: data.treatmentTypeId },
    });

    if (!treatmentType) {
      throw createError('Treatment type not found', 404);
    }

    const treatment = await prisma.treatment.create({
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
        treatmentType: true,
      },
    });

    return treatment;
  }

  static async createTreatmentForAllAnimals(
    userId: string,
    data: {
      treatmentTypeId: string;
      date: Date;
      notes?: string;
    }
  ) {
    // Get all user's animals
    const animals = await prisma.animal.findMany({
      where: { userId },
      select: { id: true },
    });

    if (animals.length === 0) {
      throw createError('No animals found', 404);
    }

    // Verify treatment type exists
    const treatmentType = await prisma.treatmentType.findUnique({
      where: { id: data.treatmentTypeId },
    });

    if (!treatmentType) {
      throw createError('Treatment type not found', 404);
    }

    // Create treatments for all animals
    const treatmentData = animals.map(animal => ({
      animalId: animal.id,
      treatmentTypeId: data.treatmentTypeId,
      date: data.date,
      notes: data.notes,
    }));

    const treatments = await prisma.treatment.createMany({
      data: treatmentData,
    });

    return {
      count: treatments.count,
      message: `Treatment applied to ${treatments.count} animals`,
    };
  }

  static async updateTreatment(
    treatmentId: string,
    userId: string,
    data: {
      treatmentTypeId?: string;
      date?: Date;
      notes?: string;
    }
  ) {
    // Verify treatment exists and belongs to user's animal
    const existingTreatment = await prisma.treatment.findFirst({
      where: {
        id: treatmentId,
        animal: {
          userId,
        },
      },
    });

    if (!existingTreatment) {
      throw createError('Treatment not found', 404);
    }

    // Verify treatment type if provided
    if (data.treatmentTypeId) {
      const treatmentType = await prisma.treatmentType.findUnique({
        where: { id: data.treatmentTypeId },
      });

      if (!treatmentType) {
        throw createError('Treatment type not found', 404);
      }
    }

    const treatment = await prisma.treatment.update({
      where: { id: treatmentId },
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
        treatmentType: true,
      },
    });

    return treatment;
  }

  static async deleteTreatment(treatmentId: string, userId: string): Promise<void> {
    // Verify treatment exists and belongs to user's animal
    const treatment = await prisma.treatment.findFirst({
      where: {
        id: treatmentId,
        animal: {
          userId,
        },
      },
    });

    if (!treatment) {
      throw createError('Treatment not found', 404);
    }

    await prisma.treatment.delete({
      where: { id: treatmentId },
    });
  }

  static async getTreatmentTypes() {
    return prisma.treatmentType.findMany({
      orderBy: { name: 'asc' },
    });
  }
}
