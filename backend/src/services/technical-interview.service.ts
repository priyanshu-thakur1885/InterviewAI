import { prisma } from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { getResumeText, getLatestAnalysis } from './resume.service';
import { getJobDescription } from './job-description.service';
import {
  generateTechnicalQuestions,
  evaluateTechnicalAnswer,
  generateInterviewSummary,
} from './ai/ai.service';
import { updateUserAnalytics } from './interview.engine';
import {
  GenerateInterviewInput,
  SubmitInterviewAnswerInput,
} from '../validators/interview.validator';
import type { TechnicalInterviewContext } from '../types/interview.types';

const TECHNICAL_MODE = 'TECHNICAL';

async function buildInterviewContext(
  userId: string,
  resumeId: string,
  jobDescriptionId: string
): Promise<TechnicalInterviewContext> {
  const [resumeText, jobDescription, analysis] = await Promise.all([
    getResumeText(userId, resumeId),
    getJobDescription(userId, jobDescriptionId),
    getLatestAnalysis(userId, resumeId),
  ]);

  const latestMatch = await prisma.jobMatch.findFirst({
    where: { userId, resumeId, jobDescriptionId },
    orderBy: { createdAt: 'desc' },
  });

  const profile = analysis?.profile;
  const ats = analysis?.ats;

  return {
    resumeText,
    jobTitle: jobDescription.title,
    company: jobDescription.company,
    jobDescription: jobDescription.description,
    skills: profile?.skills ?? [],
    programmingLanguages: profile?.programmingLanguages ?? [],
    frameworks: profile?.frameworks ?? [],
    projects: profile?.projects ?? [],
    careerLevel: profile?.careerLevel ?? 'Mid-Level',
    atsWeaknesses: profile?.weaknesses ?? [],
    missingKeywords: ats?.missingKeywords ?? [],
    missingSkills: (latestMatch?.missingSkills as string[]) ?? [],
    strengths: profile?.strengths ?? [],
    weaknesses: profile?.weaknesses ?? [],
  };
}

export async function generateInterview(userId: string, input: GenerateInterviewInput) {
  const ctx = await buildInterviewContext(userId, input.resumeId, input.jobDescriptionId);
  const questions = await generateTechnicalQuestions(ctx, input.difficulty);

  const sorted = [...questions].sort((a, b) => {
    const order = { Easy: 0, Medium: 1, Hard: 2 };
    return order[a.difficulty] - order[b.difficulty];
  });

  const interview = await prisma.interview.create({
    data: {
      userId,
      resumeId: input.resumeId,
      jobDescriptionId: input.jobDescriptionId,
      jobTitle: ctx.jobTitle,
      jobDescription: ctx.jobDescription,
      difficulty: input.difficulty,
      interviewMode: TECHNICAL_MODE,
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      questions: {
        create: sorted.map((q, index) => ({
          question: q.question,
          topic: q.topic,
          category: q.topic,
          difficulty: q.difficulty,
          questionType: q.questionType,
          expectedAnswer: q.expectedAnswer,
          hints: q.hints,
          evaluationCriteria: q.evaluationCriteria,
          orderIndex: index,
        })),
      },
    },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
    },
  });

  await updateUserAnalytics(userId);

  return formatTechnicalInterview(interview);
}

export async function submitAnswer(userId: string, input: SubmitInterviewAnswerInput) {
  const interview = await prisma.interview.findFirst({
    where: {
      id: input.interviewId,
      userId,
      interviewMode: TECHNICAL_MODE,
    },
    include: { questions: true },
  });

  if (!interview) {
    throw new NotFoundError('Interview not found');
  }

  if (interview.status === 'COMPLETED') {
    throw new AppError('Interview is already completed', 400);
  }

  const question = interview.questions.find((q) => q.id === input.questionId);
  if (!question) {
    throw new NotFoundError('Question not found in this interview');
  }

  const existing = await prisma.interviewAnswer.findFirst({
    where: { interviewId: input.interviewId, questionId: input.questionId },
  });

  if (existing) {
    throw new AppError('Answer already submitted for this question', 400);
  }

  const criteria = question.evaluationCriteria as string[];
  const evaluation = await evaluateTechnicalAnswer(
    question.question,
    question.topic ?? question.category ?? 'General',
    question.difficulty ?? 'Medium',
    question.expectedAnswer ?? '',
    criteria,
    input.answer
  );

  const answer = await prisma.interviewAnswer.create({
    data: {
      interviewId: input.interviewId,
      questionId: input.questionId,
      answer: input.answer,
      aiScore: evaluation.score,
      score: evaluation.score * 10,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      improvements: evaluation.improvements,
      idealAnswerSummary: evaluation.idealAnswerSummary,
    },
  });

  const answeredCount = await prisma.interviewAnswer.count({
    where: { interviewId: input.interviewId },
  });

  if (answeredCount >= interview.questions.length) {
    await completeTechnicalInterview(userId, input.interviewId);
  }

  return {
    ...answer,
    evaluation,
  };
}

async function completeTechnicalInterview(userId: string, interviewId: string) {
  const interview = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
    include: {
      questions: true,
      answers: { include: { question: true } },
      resume: { select: { fileName: true } },
      jobDescriptionRef: { select: { title: true, company: true } },
    },
  });

  if (!interview) return;

  const summaryInput = interview.answers
    .map(
      (a) =>
        `Topic: ${a.question.topic}\nQuestion: ${a.question.question}\nAnswer: ${a.answer}\nScore: ${a.aiScore}/10\nFeedback: ${a.feedback}`
    )
    .join('\n\n---\n\n');

  const report = await generateInterviewSummary(
    [
      `Job: ${interview.jobTitle} at ${interview.jobDescriptionRef?.company ?? ''}`,
      `Difficulty: ${interview.difficulty}`,
      summaryInput,
    ].join('\n\n')
  );

  const overallScorePercent = report.averageScore * 10;

  await prisma.interview.update({
    where: { id: interviewId },
    data: {
      status: 'COMPLETED',
      overallScore: Math.round(overallScorePercent * 100) / 100,
      feedback: report.aiInterviewSummary,
      report,
      completedAt: new Date(),
    },
  });

  await updateUserAnalytics(userId);
}

export async function getTechnicalInterview(userId: string, interviewId: string) {
  const interview = await prisma.interview.findFirst({
    where: { id: interviewId, userId, interviewMode: TECHNICAL_MODE },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      answers: {
        include: { question: true },
        orderBy: { createdAt: 'asc' },
      },
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
    },
  });

  if (!interview) {
    throw new NotFoundError('Interview not found');
  }

  return formatTechnicalInterview(interview);
}

export async function getInterviewHistory(userId: string) {
  const interviews = await prisma.interview.findMany({
    where: { userId, interviewMode: TECHNICAL_MODE },
    orderBy: { createdAt: 'desc' },
    include: {
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
      questions: { select: { id: true } },
      answers: { select: { id: true, aiScore: true } },
    },
  });

  return interviews.map((i) => ({
    id: i.id,
    date: i.createdAt,
    resumeUsed: i.resume?.fileName ?? 'Unknown',
    resumeId: i.resumeId,
    jobDescription: i.jobDescriptionRef
      ? `${i.jobDescriptionRef.title} at ${i.jobDescriptionRef.company}`
      : i.jobTitle ?? 'Unknown',
    jobDescriptionId: i.jobDescriptionId,
    overallScore: i.overallScore,
    averageScore: i.report
      ? (i.report as { averageScore?: number }).averageScore ?? null
      : i.answers.length > 0
        ? i.answers.reduce((sum, a) => sum + (a.aiScore ?? 0), 0) / i.answers.length
        : null,
    difficulty: i.difficulty,
    status: i.status,
    totalQuestions: i.questions.length,
    answeredQuestions: i.answers.length,
  }));
}

function formatTechnicalInterview(interview: {
  id: string;
  userId: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  jobTitle: string | null;
  difficulty: string | null;
  status: string;
  overallScore: number | null;
  feedback: string | null;
  report: unknown;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  questions: Array<{
    id: string;
    question: string;
    topic: string | null;
    category: string | null;
    difficulty: string | null;
    questionType: string | null;
    expectedAnswer: string | null;
    hints: unknown;
    evaluationCriteria: unknown;
    orderIndex: number;
  }>;
  answers?: Array<{
    id: string;
    questionId: string;
    answer: string;
    aiScore: number | null;
    score: number | null;
    feedback: string | null;
    strengths: unknown;
    weaknesses: unknown;
    improvements: unknown;
    idealAnswerSummary: string | null;
    question?: { id: string; question: string; topic: string | null };
  }>;
  resume?: { id: string; fileName: string } | null;
  jobDescriptionRef?: { id: string; title: string; company: string } | null;
}) {
  return {
    id: interview.id,
    resumeId: interview.resumeId,
    jobDescriptionId: interview.jobDescriptionId,
    jobTitle: interview.jobTitle,
    difficulty: interview.difficulty,
    status: interview.status,
    overallScore: interview.overallScore,
    feedback: interview.feedback,
    report: interview.report,
    startedAt: interview.startedAt,
    completedAt: interview.completedAt,
    createdAt: interview.createdAt,
    resume: interview.resume,
    jobDescription: interview.jobDescriptionRef,
    questions: interview.questions.map((q) => ({
      id: q.id,
      question: q.question,
      topic: q.topic ?? q.category,
      difficulty: q.difficulty,
      questionType: q.questionType,
      hints: q.hints as string[],
      orderIndex: q.orderIndex,
    })),
    answers: (interview.answers ?? []).map((a) => ({
      id: a.id,
      questionId: a.questionId,
      answer: a.answer,
      aiScore: a.aiScore,
      score: a.score,
      feedback: a.feedback,
      strengths: a.strengths as string[],
      weaknesses: a.weaknesses as string[],
      improvements: a.improvements as string[],
      idealAnswerSummary: a.idealAnswerSummary,
      question: a.question,
    })),
  };
}
