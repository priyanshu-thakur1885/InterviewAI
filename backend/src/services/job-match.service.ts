import { prisma } from '../config/database';
import { AppError } from '../utils/errors';
import { matchResumeToJob } from './ai/ai.service';
import { getResumeText } from './resume.service';
import { getJobDescription } from './job-description.service';
import { getLatestAnalysis } from './resume-analysis.service';
import type { JobMatchResponse } from '../types/ai.types';

export async function matchResumeWithJob(
  userId: string,
  resumeId: string,
  jobDescriptionId: string
): Promise<JobMatchResponse> {
  const [resumeText, jobDescription] = await Promise.all([
    getResumeText(userId, resumeId),
    getJobDescription(userId, jobDescriptionId),
  ]);

  const latestAnalysis = await getLatestAnalysis(userId, resumeId);

  const match = await matchResumeToJob(
    resumeText,
    jobDescription.title,
    jobDescription.company,
    jobDescription.description
  );

  const record = await prisma.jobMatch.create({
    data: {
      userId,
      resumeId,
      jobDescriptionId,
      resumeAnalysisId: latestAnalysis?.id ?? null,
      skillMatchPercent: match.skillMatchPercent,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
      recommendedSkills: match.recommendedSkills,
      interviewDifficulty: match.interviewDifficulty,
      expectedInterviewTopics: match.expectedInterviewTopics,
      likelyTechnicalQuestions: match.likelyTechnicalQuestions,
      companyExpectations: match.companyExpectations,
      rawAiResponse: match,
    },
  });

  return {
    id: record.id,
    resumeId: record.resumeId,
    jobDescriptionId: record.jobDescriptionId,
    createdAt: record.createdAt,
    match,
  };
}

export async function getMatchById(userId: string, matchId: string): Promise<JobMatchResponse> {
  const record = await prisma.jobMatch.findFirst({
    where: { id: matchId, userId },
  });
  if (!record) {
    throw new AppError('Job match not found', 404);
  }
  return formatMatch(record);
}

export async function listMatchesForResume(
  userId: string,
  resumeId: string
): Promise<JobMatchResponse[]> {
  const records = await prisma.jobMatch.findMany({
    where: { userId, resumeId },
    orderBy: { createdAt: 'desc' },
  });
  return records.map(formatMatch);
}

function formatMatch(record: {
  id: string;
  resumeId: string;
  jobDescriptionId: string;
  createdAt: Date;
  skillMatchPercent: number | null;
  matchedSkills: unknown;
  missingSkills: unknown;
  recommendedSkills: unknown;
  interviewDifficulty: string | null;
  expectedInterviewTopics: unknown;
  likelyTechnicalQuestions: unknown;
  companyExpectations: unknown;
}): JobMatchResponse {
  return {
    id: record.id,
    resumeId: record.resumeId,
    jobDescriptionId: record.jobDescriptionId,
    createdAt: record.createdAt,
    match: {
      skillMatchPercent: record.skillMatchPercent ?? 0,
      matchedSkills: record.matchedSkills as string[],
      missingSkills: record.missingSkills as string[],
      recommendedSkills: record.recommendedSkills as string[],
      interviewDifficulty: record.interviewDifficulty ?? 'Moderate',
      expectedInterviewTopics: record.expectedInterviewTopics as string[],
      likelyTechnicalQuestions: record.likelyTechnicalQuestions as string[],
      companyExpectations: record.companyExpectations as string[],
    },
  };
}
