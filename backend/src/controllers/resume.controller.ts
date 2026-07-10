import { Response, NextFunction } from 'express';
import * as resumeService from '../services/resume.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../utils/errors';

export async function upload(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }
    const result = await resumeService.uploadResume(req.user!.userId, req.file);
    sendSuccess(res, 'Resume uploaded successfully', result, 201);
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
    const resumes = await resumeService.getUserResumes(req.user!.userId);
    sendSuccess(res, 'Resumes retrieved successfully', resumes);
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await resumeService.deleteResume(req.user!.userId, getParamId(req));
    sendSuccess(res, 'Resume deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function analyze(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resumeId = req.body.resumeId as string | undefined;
    if (!resumeId) {
      throw new AppError('resumeId is required', 400);
    }
    const analysis = await resumeService.analyzeResume(req.user!.userId, resumeId);
    sendSuccess(res, 'Resume analyzed successfully', analysis, 201);
  } catch (error) {
    next(error);
  }
}

export async function analyzeById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analysis = await resumeService.analyzeResume(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Resume analyzed successfully', analysis, 201);
  } catch (error) {
    next(error);
  }
}

export async function getLatestAnalysis(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analysis = await resumeService.getLatestAnalysis(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Latest analysis retrieved successfully', analysis);
  } catch (error) {
    next(error);
  }
}

export async function getAnalysisHistory(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const history = await resumeService.getAnalysisHistory(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Analysis history retrieved successfully', history);
  } catch (error) {
    next(error);
  }
}

export async function getAnalysis(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analysis = await resumeService.getAnalysisById(
      req.user!.userId,
      getParamId(req, 'analysisId')
    );
    sendSuccess(res, 'Analysis retrieved successfully', analysis);
  } catch (error) {
    next(error);
  }
}
