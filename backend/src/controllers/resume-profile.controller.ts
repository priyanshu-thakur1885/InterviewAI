import { Response, NextFunction } from 'express';
import fs from 'fs';
import * as resumeManagement from '../services/resume-management.service';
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
    const replace = req.query.replace === 'true';
    const result = await resumeManagement.uploadResumeFile(
      req.user!.userId,
      req.file,
      replace
    );
    sendSuccess(res, 'Resume uploaded successfully', result, 201);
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
    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }
    const result = await resumeManagement.replaceResumeFile(
      req.user!.userId,
      getParamId(req),
      req.file
    );
    sendSuccess(res, 'Resume replaced successfully', result);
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
    const resumes = await resumeManagement.listResumes(req.user!.userId);
    sendSuccess(res, 'Resumes retrieved successfully', resumes);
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
    const resume = await resumeManagement.getResumeDetail(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Resume retrieved successfully', resume);
  } catch (error) {
    next(error);
  }
}

export async function download(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { filePath, fileName } = await resumeManagement.getResumeFilePath(
      req.user!.userId,
      getParamId(req)
    );
    const contentType = resumeManagement.getDownloadContentType(fileName);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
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
    const id = req.params.id ? getParamId(req) : undefined;
    if (!id) {
      throw new AppError('Resume ID is required', 400);
    }
    await resumeManagement.deleteResumeFile(req.user!.userId, id);
    sendSuccess(res, 'Resume deleted successfully');
  } catch (error) {
    next(error);
  }
}
