import { Request, Response } from 'express';
import { AuthService } from '@/services/auth.service';
import { ApiResponseHelper } from '@/utils/response';
import { AuthenticatedRequest } from '@/types';
import { asyncHandler } from '@/middleware/error';

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    const result = await AuthService.register({ name, email, password });

    // Modificando a resposta para ser compatível com o app Flutter
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token: result.token,
      user: result.user
    });
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await AuthService.login(email, password);
    
    // Modificando a resposta para ser compatível com o app Flutter
    // O app espera o token diretamente no objeto da resposta, não dentro de data
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: result.token,
      user: result.user
    });
  });

  static logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    // In a JWT-based system, logout is handled client-side by removing the token
    // Here we could implement token blacklisting if needed
    return ApiResponseHelper.success(res, null, 'Logout successful');
  });

  static getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    return ApiResponseHelper.success(res, req.user);
  });

  static updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    const { name, email, password } = req.body;

    const updatedUser = await AuthService.updateProfile(req.user.id, {
      name,
      email,
      password,
    });

    return ApiResponseHelper.success(res, updatedUser, 'Profile updated successfully');
  });

  static deleteProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.unauthorized(res);
    }

    await AuthService.deleteProfile(req.user.id);

    return ApiResponseHelper.success(res, null, 'Profile deleted successfully');
  });
}
