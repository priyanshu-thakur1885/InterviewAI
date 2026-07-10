import { Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export async function signup(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.signup(req.body);
    sendSuccess(res, 'Account created successfully', result, 201);
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body);
    sendSuccess(res, 'Login successful', result);
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await authService.logout(req.user!.userId);
    sendSuccess(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}

export async function refresh(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tokens = await authService.refreshTokens(req.body.refreshToken);
    sendSuccess(res, 'Token refreshed successfully', { tokens });
  } catch (error) {
    next(error);
  }
}
