import { Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export async function getDashboard(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await dashboardService.getDashboardData(req.user!.userId);
    sendSuccess(res, 'Dashboard data retrieved successfully', data);
  } catch (error) {
    next(error);
  }
}
