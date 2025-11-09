import prisma from '@/config/database';
import { createError } from '@/middleware/error';

export class DeviceTokenService {
  static async storeDeviceToken(userId: string, token: string) {
    // Check if token already exists for this user
    const existingToken = await prisma.deviceToken.findFirst({
      where: {
        userId,
        token,
      },
    });

    if (existingToken) {
      return existingToken;
    }

    // Create new device token
    const deviceToken = await prisma.deviceToken.create({
      data: {
        userId,
        token,
      },
    });

    return deviceToken;
  }

  static async removeDeviceToken(userId: string, token: string) {
    const deviceToken = await prisma.deviceToken.findFirst({
      where: {
        userId,
        token,
      },
    });

    if (!deviceToken) {
      throw createError('Device token not found', 404);
    }

    await prisma.deviceToken.delete({
      where: { id: deviceToken.id },
    });
  }

  static async getUserDeviceTokens(userId: string) {
    return prisma.deviceToken.findMany({
      where: { userId },
      select: {
        id: true,
        token: true,
      },
    });
  }

  static async removeAllUserTokens(userId: string) {
    const result = await prisma.deviceToken.deleteMany({
      where: { userId },
    });

    return { deletedCount: result.count };
  }
}
