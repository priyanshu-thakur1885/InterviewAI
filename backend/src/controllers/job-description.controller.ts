import { Response, NextFunction } from 'express';
import * as jobDescriptionService from '../services/job-description.service';
import * as jobMatchService from '../services/job-match.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';

export async function create(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const jd = await jobDescriptionService.createJobDescription(
      req.user!.userId,
      req.body
    );
    sendSuccess(res, 'Job description created successfully', jd, 201);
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
    const items = await jobDescriptionService.listJobDescriptions(req.user!.userId);
    sendSuccess(res, 'Job descriptions retrieved successfully', items);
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
    const jd = await jobDescriptionService.getJobDescription(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Job description retrieved successfully', jd);
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const jd = await jobDescriptionService.updateJobDescription(
      req.user!.userId,
      getParamId(req),
      req.body
    );
    sendSuccess(res, 'Job description updated successfully', jd);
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
    await jobDescriptionService.deleteJobDescription(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Job description deleted successfully');
  } catch (error) {
    next(error);
  }
}

export async function replace(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const jd = await jobDescriptionService.replaceJobDescription(
      req.user!.userId,
      getParamId(req),
      req.body
    );
    sendSuccess(res, 'Job description replaced successfully', jd);
  } catch (error) {
    next(error);
  }
}

export async function match(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await jobMatchService.matchResumeWithJob(
      req.user!.userId,
      req.body.resumeId,
      req.body.jobDescriptionId
    );
    sendSuccess(res, 'Resume matched with job description successfully', result, 201);
  } catch (error) {
    next(error);
  }
}

export async function getMatch(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await jobMatchService.getMatchById(
      req.user!.userId,
      getParamId(req, 'matchId')
    );
    sendSuccess(res, 'Job match retrieved successfully', result);
  } catch (error) {
    next(error);
  }
}
