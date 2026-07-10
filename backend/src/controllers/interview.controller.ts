import { Response, NextFunction } from 'express';
import * as interviewService from '../services/interview.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';

export async function create(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const interview = await interviewService.createInterview(req.user!.userId, req.body);
    sendSuccess(res, 'Interview created successfully', interview, 201);
  } catch (error) {
    next(error);
  }
}

export async function list(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const interviews = await interviewService.getUserInterviews(req.user!.userId);
    sendSuccess(res, 'Interviews retrieved successfully', interviews);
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
    const interview = await interviewService.getInterview(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Interview retrieved successfully', interview);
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
    const answer = await interviewService.submitAnswer(
      req.user!.userId,
      getParamId(req),
      req.body
    );
    sendSuccess(res, 'Answer submitted successfully', answer);
  } catch (error) {
    next(error);
  }
}

export async function getFeedback(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const feedback = await interviewService.getInterviewFeedback(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Feedback retrieved successfully', feedback);
  } catch (error) {
    next(error);
  }
}
