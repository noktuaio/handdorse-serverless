import { Reproduction, Prisma } from '@prisma/client';
import prisma from '@/config/database';
import { createError } from '@/middleware/error';
import { ReproductionFilters, PaginationParams } from '@/types';

export class ReproductionService {
  static async getReproductions(
    userId: string,
    filters: ReproductionFilters = {},
    pagination: PaginationParams = {}
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.ReproductionWhereInput = {
      animal: {
        userId,
      },
    };

    if (filters.animalId) {
      where.animalId = filters.animalId;
    }

    if (filters.reproductionTypeId) {
      where.reproductionTypeId = filters.reproductionTypeId;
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

    const [reproductions, total] = await Promise.all([
      prisma.reproduction.findMany({
        where,
        include: {
          animal: {
            select: {
              id: true,
              name: true,
            },
          },
          reproductionType: true,
        },
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      prisma.reproduction.count({ where }),
    ]);

    return { reproductions, total };
  }

  static async getReproductionsByAnimal(animalId: string, userId: string) {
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

    const reproductions = await prisma.reproduction.findMany({
      where: { animalId },
      include: {
        reproductionType: true,
      },
      orderBy: { date: 'desc' },
    });

    return reproductions;
  }

  static async createReproduction(
    userId: string,
    data: {
      animalId: string;
      reproductionTypeId: string;
      date: Date;
      stallion?: string;
      mare?: string;
      expectedDate?: Date;
      actualDate?: Date;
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

    // Verify reproduction type exists
    const reproductionType = await prisma.reproductionType.findUnique({
      where: { id: data.reproductionTypeId },
    });

    if (!reproductionType) {
      throw createError('Reproduction type not found', 404);
    }

    const reproduction = await prisma.reproduction.create({
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
        reproductionType: true,
      },
    });

    return reproduction;
  }

  static async updateReproduction(
    reproductionId: string,
    userId: string,
    data: {
      reproductionTypeId?: string;
      date?: Date;
      stallion?: string;
      mare?: string;
      expectedDate?: Date;
      actualDate?: Date;
      notes?: string;
    }
  ) {
    // Verify reproduction exists and belongs to user's animal
    const existingReproduction = await prisma.reproduction.findFirst({
      where: {
        id: reproductionId,
        animal: {
          userId,
        },
      },
    });

    if (!existingReproduction) {
      throw createError('Reproduction not found', 404);
    }

    // Verify reproduction type if provided
    if (data.reproductionTypeId) {
      const reproductionType = await prisma.reproductionType.findUnique({
        where: { id: data.reproductionTypeId },
      });

      if (!reproductionType) {
        throw createError('Reproduction type not found', 404);
      }
    }

    const reproduction = await prisma.reproduction.update({
      where: { id: reproductionId },
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
        reproductionType: true,
      },
    });

    return reproduction;
  }

  static async deleteReproduction(reproductionId: string, userId: string): Promise<void> {
    // Verify reproduction exists and belongs to user's animal
    const reproduction = await prisma.reproduction.findFirst({
      where: {
        id: reproductionId,
        animal: {
          userId,
        },
      },
    });

    if (!reproduction) {
      throw createError('Reproduction not found', 404);
    }

    await prisma.reproduction.delete({
      where: { id: reproductionId },
    });
  }

  static async getReproductionTypes() {
    return prisma.reproductionType.findMany({
      orderBy: { name: 'asc' },
    });
  }
}
