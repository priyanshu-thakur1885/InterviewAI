import { Response, NextFunction } from 'express';
import * as codingAssessmentService from '../services/coding-assessment.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';

export async function generate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assessment = await codingAssessmentService.generateAssessment(
      req.user!.userId,
      req.body
    );
    sendSuccess(res, 'Coding assessment generated successfully', assessment, 201);
  } catch (error) {
    next(error);
  }
}

export async function submit(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await codingAssessmentService.submitSolution(req.user!.userId, req.body);
    sendSuccess(res, 'Code evaluated successfully', result);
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
    const assessment = await codingAssessmentService.getCodingAssessment(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Coding assessment retrieved successfully', assessment);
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
    const items = await codingAssessmentService.getCodingHistory(req.user!.userId);
    sendSuccess(res, 'Coding assessment history retrieved successfully', items);
  } catch (error) {
    next(error);
  }
}
