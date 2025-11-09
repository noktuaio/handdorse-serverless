import { Response } from 'express';
import { DeviceTokenService } from '@/services/device-token.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class DeviceTokenController {
  static storeDeviceToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { token } = req.body;

    const deviceToken = await DeviceTokenService.storeDeviceToken(req.user.id, token);

    ApiResponseHelper.success(res, deviceToken, 'Device token stored successfully');
  });

  static removeDeviceToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { token } = req.body;

    await DeviceTokenService.removeDeviceToken(req.user.id, token);

    ApiResponseHelper.success(res, null, 'Device token removed successfully');
  });

  static getUserDeviceTokens = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const tokens = await DeviceTokenService.getUserDeviceTokens(req.user.id);

    ApiResponseHelper.success(res, tokens);
  });

  static removeAllUserTokens = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const result = await DeviceTokenService.removeAllUserTokens(req.user.id);

    ApiResponseHelper.success(res, result, 'All device tokens removed successfully');
  });
}
