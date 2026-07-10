import { Response, NextFunction } from 'express';
import * as technicalInterviewService from '../services/technical-interview.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';

export async function generate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const interview = await technicalInterviewService.generateInterview(
      req.user!.userId,
      req.body
    );
    sendSuccess(res, 'Interview generated successfully', interview, 201);
  } catch (error) {
    next(error);
  }
}

export async function submitAnswer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await technicalInterviewService.submitAnswer(
      req.user!.userId,
      req.body
    );
    sendSuccess(res, 'Answer evaluated successfully', result);
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const interview = await technicalInterviewService.getTechnicalInterview(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Interview retrieved successfully', interview);
  } catch (error) {
    next(error);
  }
}

export async function history(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await technicalInterviewService.getInterviewHistory(
      req.user!.userId
    );
    sendSuccess(res, 'Interview history retrieved successfully', items);
  } catch (error) {
    next(error);
  }
}
