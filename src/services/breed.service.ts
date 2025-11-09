import prisma from '@/config/database';

export class BreedService {
  static async getBreeds() {
    return prisma.breed.findMany({
      include: {
        association: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  static async getBreedById(breedId: string) {
    return prisma.breed.findUnique({
      where: { id: breedId },
      include: {
        association: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}
