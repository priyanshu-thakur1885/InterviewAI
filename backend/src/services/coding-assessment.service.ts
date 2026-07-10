import { prisma } from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { getResumeText, getLatestAnalysis } from './resume.service';
import { getJobDescription } from './job-description.service';
import {
  generateCodingQuestions,
  evaluateCodingSubmission,
  generateCodingAssessmentSummary,
} from './ai/ai.service';
import {
  GenerateCodingAssessmentInput,
  SubmitCodingSolutionInput,
} from '../validators/coding.validator';
import type { CodingAssessmentContext } from '../types/coding.types';

async function buildCodingContext(
  userId: string,
  resumeId: string,
  jobDescriptionId: string
): Promise<CodingAssessmentContext> {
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

export async function generateAssessment(
  userId: string,
  input: GenerateCodingAssessmentInput
) {
  const ctx = await buildCodingContext(userId, input.resumeId, input.jobDescriptionId);
  const questions = await generateCodingQuestions(ctx, input.difficulty);

  const sorted = [...questions].sort((a, b) => {
    const order = { Easy: 0, Medium: 1, Hard: 2 };
    return order[a.difficulty] - order[b.difficulty];
  });

  const assessment = await prisma.codingAssessment.create({
    data: {
      userId,
      resumeId: input.resumeId,
      jobDescriptionId: input.jobDescriptionId,
      difficulty: input.difficulty,
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      questions: {
        create: sorted.map((q, index) => ({
          title: q.title,
          description: q.description,
          inputFormat: q.inputFormat,
          outputFormat: q.outputFormat,
          difficulty: q.difficulty,
          topic: q.topic,
          constraints: q.constraints,
          examples: q.examples,
          visibleTestCases: q.visibleTestCases,
          hiddenTestCases: q.hiddenTestCases,
          starterCode: q.starterCode,
          expectedComplexity: {
            time: q.expectedTimeComplexity,
            space: q.expectedSpaceComplexity,
          },
          hints: q.hints,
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

  return formatCodingAssessment(assessment);
}

export async function submitSolution(userId: string, input: SubmitCodingSolutionInput) {
  const assessment = await prisma.codingAssessment.findFirst({
    where: { id: input.assessmentId, userId },
    include: { questions: true },
  });

  if (!assessment) {
    throw new NotFoundError('Coding assessment not found');
  }

  if (assessment.status === 'COMPLETED') {
    throw new AppError('Assessment is already completed', 400);
  }

  const question = assessment.questions.find((q) => q.id === input.questionId);
  if (!question) {
    throw new NotFoundError('Question not found in this assessment');
  }

  const existing = await prisma.codingSubmission.findFirst({
    where: { assessmentId: input.assessmentId, questionId: input.questionId },
  });

  if (existing) {
    throw new AppError('Solution already submitted for this question', 400);
  }

  const complexity = question.expectedComplexity as { time?: string; space?: string } | null;
  const evaluation = await evaluateCodingSubmission(
    {
      title: question.title,
      description: question.description,
      inputFormat: question.inputFormat,
      outputFormat: question.outputFormat,
      constraints: question.constraints as string[],
      examples: question.examples as Array<{ input: string; output: string }>,
      visibleTestCases: question.visibleTestCases as Array<{
        input: string;
        expectedOutput: string;
      }>,
      hiddenTestCases: question.hiddenTestCases as Array<{
        input: string;
        expectedOutput: string;
      }>,
      expectedTimeComplexity: complexity?.time ?? 'O(n)',
      expectedSpaceComplexity: complexity?.space ?? 'O(1)',
    },
    input.language,
    input.code,
    input.explanation ?? null
  );

  const submission = await prisma.codingSubmission.create({
    data: {
      assessmentId: input.assessmentId,
      questionId: input.questionId,
      language: input.language,
      code: input.code,
      explanation: input.explanation,
      aiScore: evaluation.score,
      correctness: evaluation.correctness,
      timeComplexityScore: evaluation.timeComplexityScore,
      spaceComplexityScore: evaluation.spaceComplexityScore,
      cleanCodeScore: evaluation.cleanCodeScore,
      optimizationScore: evaluation.optimizationScore,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      improvements: evaluation.improvements,
      testCaseResults: evaluation.testCaseResults,
      complexityAnalysis: evaluation.complexityAnalysis,
      alternativeApproach: evaluation.alternativeApproach,
      industryBestPractice: evaluation.industryBestPractice,
    },
  });

  const submissionCount = await prisma.codingSubmission.count({
    where: { assessmentId: input.assessmentId },
  });

  if (submissionCount >= assessment.questions.length) {
    await completeCodingAssessment(userId, input.assessmentId);
  }

  return { ...submission, evaluation };
}

async function completeCodingAssessment(userId: string, assessmentId: string) {
  const assessment = await prisma.codingAssessment.findFirst({
    where: { id: assessmentId, userId },
    include: {
      questions: true,
      submissions: { include: { question: true } },
      jobDescriptionRef: { select: { title: true, company: true } },
    },
  });

  if (!assessment) return;

  const summaryInput = assessment.submissions
    .map(
      (s) =>
        `Question: ${s.question.title}\nTopic: ${s.question.topic}\nDifficulty: ${s.question.difficulty}\nLanguage: ${s.language}\nScore: ${s.aiScore}/10\nCorrectness: ${s.correctness}/10\nFeedback: ${s.feedback}`
    )
    .join('\n\n---\n\n');

  const report = await generateCodingAssessmentSummary(
    [
      `Job: ${assessment.jobDescriptionRef?.title ?? ''} at ${assessment.jobDescriptionRef?.company ?? ''}`,
      `Difficulty: ${assessment.difficulty}`,
      summaryInput,
    ].join('\n\n')
  );

  await prisma.codingAssessment.update({
    where: { id: assessmentId },
    data: {
      status: 'COMPLETED',
      overallScore: report.averageScore,
      report,
      completedAt: new Date(),
    },
  });
}

export async function getCodingAssessment(userId: string, assessmentId: string) {
  const assessment = await prisma.codingAssessment.findFirst({
    where: { id: assessmentId, userId },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      submissions: { orderBy: { createdAt: 'asc' } },
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
    },
  });

  if (!assessment) {
    throw new NotFoundError('Coding assessment not found');
  }

  return formatCodingAssessment(assessment);
}

export async function getCodingHistory(userId: string) {
  const assessments = await prisma.codingAssessment.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
      questions: { select: { id: true } },
      submissions: { select: { id: true, aiScore: true, language: true } },
    },
  });

  return assessments.map((a) => {
    const languages = [...new Set(a.submissions.map((s) => s.language))];
    const timeTakenMs =
      a.startedAt && a.completedAt
        ? a.completedAt.getTime() - a.startedAt.getTime()
        : null;

    return {
      id: a.id,
      date: a.createdAt,
      difficulty: a.difficulty,
      language: languages.join(', ') || 'N/A',
      overallScore: a.overallScore,
      averageScore:
        a.report && typeof a.report === 'object' && 'averageScore' in a.report
          ? (a.report as { averageScore: number }).averageScore
          : a.submissions.length > 0
            ? a.submissions.reduce((sum, s) => sum + (s.aiScore ?? 0), 0) / a.submissions.length
            : null,
      status: a.status,
      totalQuestions: a.questions.length,
      questionsAttempted: a.submissions.length,
      timeTakenMs,
      resumeUsed: a.resume?.fileName ?? 'Unknown',
      jobDescription: a.jobDescriptionRef
        ? `${a.jobDescriptionRef.title} at ${a.jobDescriptionRef.company}`
        : 'Unknown',
    };
  });
}

function formatCodingAssessment(assessment: {
  id: string;
  userId: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  difficulty: string | null;
  status: string;
  overallScore: number | null;
  report: unknown;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  questions: Array<{
    id: string;
    title: string;
    description: string;
    inputFormat: string | null;
    outputFormat: string | null;
    difficulty: string | null;
    topic: string | null;
    constraints: unknown;
    examples: unknown;
    visibleTestCases: unknown;
    hiddenTestCases: unknown;
    starterCode: unknown;
    expectedComplexity: unknown;
    hints: unknown;
    orderIndex: number;
  }>;
  submissions?: Array<{
    id: string;
    questionId: string;
    language: string;
    code: string;
    explanation: string | null;
    aiScore: number | null;
    correctness: number | null;
    timeComplexityScore: number | null;
    spaceComplexityScore: number | null;
    cleanCodeScore: number | null;
    optimizationScore: number | null;
    feedback: string | null;
    strengths: unknown;
    weaknesses: unknown;
    improvements: unknown;
    testCaseResults: unknown;
    complexityAnalysis: string | null;
    alternativeApproach: string | null;
    industryBestPractice: string | null;
    createdAt: Date;
  }>;
  resume?: { id: string; fileName: string } | null;
  jobDescriptionRef?: { id: string; title: string; company: string } | null;
}) {
  return {
    id: assessment.id,
    resumeId: assessment.resumeId,
    jobDescriptionId: assessment.jobDescriptionId,
    difficulty: assessment.difficulty,
    status: assessment.status,
    overallScore: assessment.overallScore,
    report: assessment.report,
    startedAt: assessment.startedAt,
    completedAt: assessment.completedAt,
    createdAt: assessment.createdAt,
    resume: assessment.resume,
    jobDescription: assessment.jobDescriptionRef,
    questions: assessment.questions.map((q) => {
      const complexity = q.expectedComplexity as { time?: string; space?: string } | null;
      return {
        id: q.id,
        title: q.title,
        description: q.description,
        inputFormat: q.inputFormat,
        outputFormat: q.outputFormat,
        difficulty: q.difficulty,
        topic: q.topic,
        constraints: q.constraints as string[],
        examples: q.examples as Array<{ input: string; output: string; explanation?: string }>,
        visibleTestCases: q.visibleTestCases as Array<{
          input: string;
          expectedOutput: string;
          description?: string;
        }>,
        starterCode: q.starterCode as Record<string, string>,
        expectedTimeComplexity: complexity?.time ?? null,
        expectedSpaceComplexity: complexity?.space ?? null,
        hints: q.hints as string[],
        orderIndex: q.orderIndex,
      };
    }),
    submissions: (assessment.submissions ?? []).map((s) => ({
      id: s.id,
      questionId: s.questionId,
      language: s.language,
      code: s.code,
      explanation: s.explanation,
      aiScore: s.aiScore,
      correctness: s.correctness,
      timeComplexityScore: s.timeComplexityScore,
      spaceComplexityScore: s.spaceComplexityScore,
      cleanCodeScore: s.cleanCodeScore,
      optimizationScore: s.optimizationScore,
      feedback: s.feedback,
      strengths: s.strengths as string[],
      weaknesses: s.weaknesses as string[],
      improvements: s.improvements as string[],
      testCaseResults: s.testCaseResults as Array<{
        testCaseIndex: number;
        isHidden: boolean;
        passed: boolean;
        reason: string;
      }> | null,
      complexityAnalysis: s.complexityAnalysis,
      alternativeApproach: s.alternativeApproach,
      industryBestPractice: s.industryBestPractice,
      createdAt: s.createdAt,
    })),
  };
}
