import fs from 'fs';
import path from 'path';
import { prisma } from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { deleteFile } from './upload.service';
import { parseResumePdf } from './resume-parser.service';

export interface ResumeListItem {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  isActive: boolean;
  hasParsedContent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResumeDetail extends ResumeListItem {
  parsedContent: string | null;
  analysisCount: number;
}

async function deactivateUserResumes(userId: string): Promise<void> {
  await prisma.resume.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false },
  });
}

export async function uploadResumeFile(
  userId: string,
  file: Express.Multer.File,
  replace = false
): Promise<ResumeListItem> {
  if (file.mimetype !== 'application/pdf') {
    deleteFile(file.path);
    throw new AppError('Only PDF files are allowed', 400);
  }

  if (file.size > 5 * 1024 * 1024) {
    deleteFile(file.path);
    throw new AppError('File size must not exceed 5MB', 400);
  }

  let parsedContent: string;
  try {
    parsedContent = await parseResumePdf(file.path);
  } catch (error) {
    deleteFile(file.path);
    throw error;
  }

  if (replace) {
    await deactivateUserResumes(userId);
  }

  const resume = await prisma.resume.create({
    data: {
      userId,
      fileName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      mimeType: file.mimetype,
      parsedContent,
      isActive: true,
    },
  });

  return toListItem(resume);
}

export async function replaceResumeFile(
  userId: string,
  resumeId: string,
  file: Express.Multer.File
): Promise<ResumeListItem> {
  const existing = await getResumeRecord(userId, resumeId);

  if (file.mimetype !== 'application/pdf') {
    deleteFile(file.path);
    throw new AppError('Only PDF files are allowed', 400);
  }

  let parsedContent: string;
  try {
    parsedContent = await parseResumePdf(file.path);
  } catch (error) {
    deleteFile(file.path);
    throw error;
  }

  deleteFile(existing.filePath);

  const updated = await prisma.resume.update({
    where: { id: resumeId },
    data: {
      fileName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      mimeType: file.mimetype,
      parsedContent,
      isActive: true,
    },
  });

  return toListItem(updated);
}

export async function listResumes(userId: string): Promise<ResumeListItem[]> {
  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return resumes.map(toListItem);
}

export async function getResumeDetail(userId: string, resumeId: string): Promise<ResumeDetail> {
  const resume = await getResumeRecord(userId, resumeId);
  const analysisCount = await prisma.resumeAnalysis.count({ where: { resumeId } });

  return {
    ...toListItem(resume),
    parsedContent: resume.parsedContent,
    analysisCount,
  };
}

export async function getResumeFilePath(userId: string, resumeId: string): Promise<{
  filePath: string;
  fileName: string;
}> {
  const resume = await getResumeRecord(userId, resumeId);
  if (!fs.existsSync(resume.filePath)) {
    throw new NotFoundError('Resume file not found on disk');
  }
  return { filePath: resume.filePath, fileName: resume.fileName };
}

export async function deleteResumeFile(userId: string, resumeId: string): Promise<void> {
  const resume = await getResumeRecord(userId, resumeId);
  deleteFile(resume.filePath);
  await prisma.resume.delete({ where: { id: resumeId } });
}

export async function getResumeText(userId: string, resumeId: string): Promise<string> {
  const resume = await getResumeRecord(userId, resumeId);

  if (resume.parsedContent) {
    return resume.parsedContent;
  }

  const text = await parseResumePdf(resume.filePath);
  await prisma.resume.update({
    where: { id: resumeId },
    data: { parsedContent: text },
  });
  return text;
}

export async function getActiveResume(userId: string): Promise<ResumeListItem | null> {
  const resume = await prisma.resume.findFirst({
    where: { userId, isActive: true },
    orderBy: { createdAt: 'desc' },
  });
  return resume ? toListItem(resume) : null;
}

async function getResumeRecord(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!resume) {
    throw new NotFoundError('Resume not found');
  }
  return resume;
}

function toListItem(resume: {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  isActive: boolean;
  parsedContent: string | null;
  createdAt: Date;
  updatedAt: Date;
}): ResumeListItem {
  return {
    id: resume.id,
    fileName: resume.fileName,
    fileSize: resume.fileSize,
    mimeType: resume.mimeType,
    isActive: resume.isActive,
    hasParsedContent: !!resume.parsedContent,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}

export function getDownloadContentType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  return 'application/octet-stream';
}
