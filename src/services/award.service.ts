import { Award, Prisma } from '@prisma/client';
import prisma from '@/config/database';
import { createError } from '@/middleware/error';
import { AwardFilters, PaginationParams } from '@/types';

export class AwardService {
  static async getAwards(
    userId: string,
    filters: AwardFilters = {},
    pagination: PaginationParams = {}
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.AwardWhereInput = {
      animal: {
        userId,
      },
    };

    if (filters.animalId) {
      where.animalId = filters.animalId;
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

    const [awards, total] = await Promise.all([
      prisma.award.findMany({
        where,
        include: {
          animal: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      prisma.award.count({ where }),
    ]);

    return { awards, total };
  }

  static async getAwardsByAnimal(animalId: string, userId: string) {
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

    const awards = await prisma.award.findMany({
      where: { animalId },
      orderBy: { date: 'desc' },
    });

    return awards;
  }

  static async countAwardsByAnimal(animalId: string, userId: string) {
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

    const count = await prisma.award.count({
      where: { animalId },
    });

    return { count };
  }

  static async createAward(
    userId: string,
    data: {
      animalId: string;
      title: string;
      description?: string;
      date: Date;
      position?: string;
      location?: string;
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

    const award = await prisma.award.create({
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return award;
  }

  static async updateAward(
    awardId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      date?: Date;
      position?: string;
      location?: string;
    }
  ) {
    // Verify award exists and belongs to user's animal
    const existingAward = await prisma.award.findFirst({
      where: {
        id: awardId,
        animal: {
          userId,
        },
      },
    });

    if (!existingAward) {
      throw createError('Award not found', 404);
    }

    const award = await prisma.award.update({
      where: { id: awardId },
      data,
      include: {
        animal: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return award;
  }

  static async deleteAward(awardId: string, userId: string): Promise<void> {
    // Verify award exists and belongs to user's animal
    const award = await prisma.award.findFirst({
      where: {
        id: awardId,
        animal: {
          userId,
        },
      },
    });

    if (!award) {
      throw createError('Award not found', 404);
    }

    await prisma.award.delete({
      where: { id: awardId },
    });
  }

  static async getAwardsDebug(userId: string) {
    // Debug endpoint to help troubleshoot awards
    const animals = await prisma.animal.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            awards: true,
          },
        },
      },
    });

    const totalAwards = await prisma.award.count({
      where: {
        animal: {
          userId,
        },
      },
    });

    return {
      totalAnimals: animals.length,
      totalAwards,
      animalAwards: animals,
    };
  }
}
