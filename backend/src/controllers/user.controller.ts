import { Response, NextFunction } from 'express';
import * as userService from '../services/user.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await userService.getProfile(req.user!.userId);
    sendSuccess(res, 'Profile retrieved successfully', profile);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const profile = await userService.updateProfile(req.user!.userId, req.body);
    sendSuccess(res, 'Profile updated successfully', profile);
  } catch (error) {
    next(error);
  }
}
