import fs from 'fs';
import { prisma } from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { parseResumePdf } from './resume-parser.service';
import { analyzeResumeProfile, calculateAtsScore } from './ai/ai.service';
import type { ResumeProfileResult, ResumeAnalysisResponse } from '../types/ai.types';

export async function uploadResume(
  userId: string,
  file: Express.Multer.File
): Promise<{
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: Date;
}> {
  let parsedContent: string | null = null;

  if (file.mimetype === 'application/pdf') {
    parsedContent = await parseResumePdf(file.path);
  } else if (file.mimetype === 'text/plain') {
    parsedContent = fs.readFileSync(file.path, 'utf-8');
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

  return {
    id: resume.id,
    fileName: resume.fileName,
    fileSize: resume.fileSize,
    uploadedAt: resume.createdAt,
  };
}

export async function getUserResumes(userId: string) {
  return prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      fileName: true,
      fileSize: true,
      mimeType: true,
      isActive: true,
      parsedContent: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getResumeById(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({
    where: { id: resumeId, userId },
  });
  if (!resume) {
    throw new NotFoundError('Resume not found');
  }
  return resume;
}

export async function deleteResume(userId: string, resumeId: string): Promise<void> {
  const resume = await getResumeById(userId, resumeId);
  if (fs.existsSync(resume.filePath)) {
    fs.unlinkSync(resume.filePath);
  }
  await prisma.resume.delete({ where: { id: resumeId } });
}

export async function getResumeText(userId: string, resumeId: string): Promise<string> {
  const resume = await getResumeById(userId, resumeId);

  if (resume.parsedContent?.trim()) {
    return resume.parsedContent;
  }

  if (resume.mimeType === 'application/pdf') {
    const text = await parseResumePdf(resume.filePath);
    await prisma.resume.update({
      where: { id: resumeId },
      data: { parsedContent: text },
    });
    return text;
  }

  if (resume.mimeType === 'text/plain' && fs.existsSync(resume.filePath)) {
    const text = fs.readFileSync(resume.filePath, 'utf-8');
    await prisma.resume.update({
      where: { id: resumeId },
      data: { parsedContent: text },
    });
    return text;
  }

  throw new AppError(
    'Unable to extract text from resume. Please upload a text-based PDF.',
    422
  );
}

export async function analyzeResume(
  userId: string,
  resumeId: string
): Promise<ResumeAnalysisResponse> {
  const resumeText = await getResumeText(userId, resumeId);

  const [profile, ats] = await Promise.all([
    analyzeResumeProfile(resumeText),
    calculateAtsScore(resumeText),
  ]);

  const analysis = await prisma.resumeAnalysis.create({
    data: {
      resumeId,
      userId,
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      skills: profile.skills,
      programmingLanguages: profile.programmingLanguages,
      frameworks: profile.frameworks,
      libraries: profile.libraries,
      databases: profile.databases,
      cloud: profile.cloud,
      aiTechnologies: profile.aiTechnologies,
      projects: profile.projects,
      experience: profile.experience,
      education: profile.education,
      certifications: profile.certifications,
      strengths: profile.strengths,
      weaknesses: profile.weaknesses,
      careerLevel: profile.careerLevel,
      overallAtsScore: ats.overallAtsScore,
      keywordMatch: ats.keywordMatch,
      formattingScore: ats.formattingScore,
      technicalSkillsScore: ats.technicalSkillsScore,
      projectScore: ats.projectScore,
      improvementSuggestions: ats.improvementSuggestions,
      missingKeywords: ats.missingKeywords,
      rawAiResponse: { profile, ats },
    },
  });

  return formatAnalysisResponse(analysis);
}

export async function getLatestAnalysis(
  userId: string,
  resumeId: string
): Promise<ResumeAnalysisResponse | null> {
  await getResumeById(userId, resumeId);
  const analysis = await prisma.resumeAnalysis.findFirst({
    where: { resumeId, userId },
    orderBy: { createdAt: 'desc' },
  });
  return analysis ? formatAnalysisResponse(analysis) : null;
}

export async function getAnalysisHistory(
  userId: string,
  resumeId: string
): Promise<ResumeAnalysisResponse[]> {
  await getResumeById(userId, resumeId);
  const analyses = await prisma.resumeAnalysis.findMany({
    where: { resumeId, userId },
    orderBy: { createdAt: 'desc' },
  });
  return analyses.map(formatAnalysisResponse);
}

export async function getAnalysisById(
  userId: string,
  analysisId: string
): Promise<ResumeAnalysisResponse> {
  const analysis = await prisma.resumeAnalysis.findFirst({
    where: { id: analysisId, userId },
  });
  if (!analysis) {
    throw new NotFoundError('Analysis not found');
  }
  return formatAnalysisResponse(analysis);
}

export async function readResumeContent(resumeId: string): Promise<string | null> {
  const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
  if (!resume) return null;

  if (resume.parsedContent) {
    return resume.parsedContent;
  }

  if (resume.mimeType === 'application/pdf' && fs.existsSync(resume.filePath)) {
    return parseResumePdf(resume.filePath);
  }

  if (resume.mimeType === 'text/plain' && fs.existsSync(resume.filePath)) {
    return fs.readFileSync(resume.filePath, 'utf-8');
  }

  return null;
}

function buildSummary(profile: ResumeProfileResult): string {
  const name = profile.fullName ?? 'The candidate';
  const level = profile.careerLevel ?? 'professional';
  const topSkills = [
    ...profile.programmingLanguages,
    ...profile.frameworks,
    ...profile.skills,
  ]
    .slice(0, 8)
    .join(', ');

  const experienceYears = profile.experience.length;
  const parts = [
    `${name} is a ${level} with ${experienceYears} listed role${experienceYears === 1 ? '' : 's'}.`,
  ];

  if (topSkills) {
    parts.push(`Core skills include ${topSkills}.`);
  }
  if (profile.strengths.length > 0) {
    parts.push(`Key strengths: ${profile.strengths.slice(0, 3).join('; ')}.`);
  }

  return parts.join(' ');
}

function formatAnalysisResponse(analysis: {
  id: string;
  resumeId: string;
  createdAt: Date;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  skills: unknown;
  programmingLanguages: unknown;
  frameworks: unknown;
  libraries: unknown;
  databases: unknown;
  cloud: unknown;
  aiTechnologies: unknown;
  projects: unknown;
  experience: unknown;
  education: unknown;
  certifications: unknown;
  strengths: unknown;
  weaknesses: unknown;
  careerLevel: string | null;
  overallAtsScore: number | null;
  keywordMatch: number | null;
  formattingScore: number | null;
  technicalSkillsScore: number | null;
  projectScore: number | null;
  improvementSuggestions: unknown;
  missingKeywords: unknown;
}): ResumeAnalysisResponse {
  const profile = {
    fullName: analysis.fullName,
    email: analysis.email,
    phone: analysis.phone,
    skills: analysis.skills as string[],
    programmingLanguages: analysis.programmingLanguages as string[],
    frameworks: analysis.frameworks as string[],
    libraries: analysis.libraries as string[],
    databases: analysis.databases as string[],
    cloud: analysis.cloud as string[],
    aiTechnologies: analysis.aiTechnologies as string[],
    projects: analysis.projects as ResumeAnalysisResponse['profile']['projects'],
    experience: analysis.experience as ResumeAnalysisResponse['profile']['experience'],
    education: analysis.education as ResumeAnalysisResponse['profile']['education'],
    certifications: analysis.certifications as string[],
    strengths: analysis.strengths as string[],
    weaknesses: analysis.weaknesses as string[],
    careerLevel: analysis.careerLevel ?? 'Unknown',
  };

  const ats = {
    overallAtsScore: analysis.overallAtsScore ?? 0,
    keywordMatch: analysis.keywordMatch ?? 0,
    formattingScore: analysis.formattingScore ?? 0,
    technicalSkillsScore: analysis.technicalSkillsScore ?? 0,
    projectScore: analysis.projectScore ?? 0,
    improvementSuggestions: analysis.improvementSuggestions as string[],
    missingKeywords: analysis.missingKeywords as string[],
  };

  const allSkills = [
    ...profile.skills,
    ...profile.programmingLanguages,
    ...profile.frameworks,
    ...profile.libraries,
    ...profile.databases,
    ...profile.cloud,
    ...profile.aiTechnologies,
  ];

  return {
    id: analysis.id,
    resumeId: analysis.resumeId,
    createdAt: analysis.createdAt,
    summary: buildSummary(profile),
    careerLevel: profile.careerLevel,
    skills: [...new Set(allSkills)],
    strengths: profile.strengths,
    weaknesses: profile.weaknesses,
    profile,
    ats,
  };
}
