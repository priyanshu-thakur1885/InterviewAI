import { prisma } from '../../config/database';
import { Prisma } from '@prisma/client';
import { NotFoundError, AppError } from '../../utils/errors';
import { getResumeText, getLatestAnalysis } from '../resume.service';
import { getJobDescription } from '../job-description.service';
import { generateFirstQuestion, evaluateAnswerAndDecideNext, generateFinalReport } from './ai-evaluation.service';
import {
  appendToTranscript,
  buildConversationHistory,
  calculateAverageAnswerLength,
  countWords,
  createTranscriptEntry,
} from './transcript.service';
import {
  MAX_VOICE_QUESTIONS,
  shouldCompleteInterview,
  resolveNextAction,
  mapQuestionType,
  isFollowUp,
} from './interview-session.service';
import { getSpeechConfig } from './speech.service';
import {
  StartVoiceInterviewInput,
  SubmitVoiceAnswerInput,
  EndVoiceInterviewInput,
} from '../../validators/voice.validator';
import type { TranscriptEntry, VoiceInterviewContext, VoiceSessionStatus } from '../../types/voice.types';

function parseTranscript(data: unknown): TranscriptEntry[] {
  if (!Array.isArray(data)) return [];
  return data as TranscriptEntry[];
}

function toJsonTranscript(transcript: TranscriptEntry[]): Prisma.InputJsonValue {
  return transcript as unknown as Prisma.InputJsonValue;
}

async function buildVoiceContext(
  userId: string,
  resumeId: string,
  jobDescriptionId: string,
  interviewType: string,
  difficulty: string
): Promise<VoiceInterviewContext> {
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
    interviewType,
    difficulty,
  };
}

function computeRunningAverage(scores: number[]): number {
  if (scores.length === 0) return 0;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

async function completeVoiceInterview(voiceInterviewId: string, userId: string) {
  const interview = await prisma.voiceInterview.findFirst({
    where: { id: voiceInterviewId, userId },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      answers: { include: { feedback: true, question: true } },
      jobDescriptionRef: { select: { title: true, company: true } },
    },
  });

  if (!interview) return null;

  const summaryInput = interview.answers
    .map(
      (a) =>
        `Q: ${a.question.question}\nA: ${a.transcript}\nScore: ${a.feedback?.score ?? 0}/10\nFeedback: ${a.feedback?.feedback ?? ''}`
    )
    .join('\n\n---\n\n');

  const report = await generateFinalReport(
    [
      `Job: ${interview.jobDescriptionRef?.title ?? ''} at ${interview.jobDescriptionRef?.company ?? ''}`,
      `Type: ${interview.interviewType}`,
      `Difficulty: ${interview.difficulty}`,
      summaryInput,
    ].join('\n\n')
  );

  const durationSeconds = interview.startedAt
    ? Math.floor((Date.now() - interview.startedAt.getTime()) / 1000)
    : null;

  const transcript = parseTranscript(interview.transcript);
  const enrichedReport = {
    ...report,
    averageAnswerLength: calculateAverageAnswerLength(transcript) || report.averageAnswerLength,
  };

  await prisma.voiceInterview.update({
    where: { id: voiceInterviewId },
    data: {
      status: 'COMPLETED',
      sessionStatus: 'COMPLETED',
      overallScore: report.overallTechnicalScore,
      technicalScore: report.overallTechnicalScore,
      communicationScore: report.communicationScore,
      confidenceScore: report.confidenceScore,
      problemSolvingScore: report.problemSolvingScore,
      report: enrichedReport,
      durationSeconds,
      completedAt: new Date(),
    },
  });

  return enrichedReport;
}

export async function startInterview(userId: string, input: StartVoiceInterviewInput) {
  const ctx = await buildVoiceContext(
    userId,
    input.resumeId,
    input.jobDescriptionId,
    input.interviewType,
    input.difficulty
  );

  const firstQ = await generateFirstQuestion(ctx);

  const transcript = appendToTranscript(
    [],
    createTranscriptEntry('interviewer', firstQ.spokenText)
  );

  const interview = await prisma.voiceInterview.create({
    data: {
      userId,
      resumeId: input.resumeId,
      jobDescriptionId: input.jobDescriptionId,
      interviewType: input.interviewType,
      difficulty: input.difficulty,
      status: 'IN_PROGRESS',
      sessionStatus: 'SPEAKING',
      transcript: toJsonTranscript(transcript),
      startedAt: new Date(),
      questions: {
        create: {
          question: firstQ.question,
          spokenText: firstQ.spokenText,
          topic: firstQ.topic,
          difficulty: firstQ.difficulty,
          questionType: 'initial',
          isFollowUp: false,
          orderIndex: 0,
        },
      },
    },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
    },
  });

  const currentQuestion = interview.questions[0];

  return {
    ...formatVoiceInterview(interview),
    currentQuestion: formatQuestion(currentQuestion),
    sessionStatus: 'SPEAKING' as VoiceSessionStatus,
    maxQuestions: MAX_VOICE_QUESTIONS,
    speechConfig: await getSpeechConfig(interview.id, userId),
  };
}

export async function submitAnswer(userId: string, input: SubmitVoiceAnswerInput) {
  const interview = await prisma.voiceInterview.findFirst({
    where: { id: input.voiceInterviewId, userId },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      answers: { include: { feedback: true } },
    },
  });

  if (!interview) throw new NotFoundError('Voice interview not found');
  if (interview.status === 'COMPLETED') {
    throw new AppError('Interview is already completed', 400);
  }

  const question = interview.questions.find((q) => q.id === input.questionId);
  if (!question) throw new NotFoundError('Question not found');

  const existing = await prisma.voiceAnswer.findFirst({
    where: { voiceInterviewId: input.voiceInterviewId, questionId: input.questionId },
  });
  if (existing) throw new AppError('Answer already submitted for this question', 400);

  await prisma.voiceInterview.update({
    where: { id: input.voiceInterviewId },
    data: { sessionStatus: 'EVALUATING' },
  });

  const ctx = await buildVoiceContext(
    userId,
    interview.resumeId!,
    interview.jobDescriptionId!,
    interview.interviewType!,
    interview.difficulty!
  );

  let transcript = parseTranscript(interview.transcript);
  transcript = appendToTranscript(transcript, createTranscriptEntry('candidate', input.transcript));

  const answeredCount = interview.answers.length + 1;
  const history = buildConversationHistory(transcript);

  const processing = await evaluateAnswerAndDecideNext(
    ctx,
    question.question,
    question.topic ?? 'General',
    question.difficulty ?? 'Medium',
    input.transcript,
    history,
    answeredCount,
    MAX_VOICE_QUESTIONS
  );

  const resolvedAction = resolveNextAction(processing.nextAction, answeredCount);
  const complete = shouldCompleteInterview(resolvedAction, answeredCount);

  const answer = await prisma.voiceAnswer.create({
    data: {
      voiceInterviewId: input.voiceInterviewId,
      questionId: input.questionId,
      transcript: input.transcript,
      durationSeconds: input.durationSeconds,
      wordCount: countWords(input.transcript),
    },
  });

  const feedback = await prisma.voiceFeedback.create({
    data: {
      voiceInterviewId: input.voiceInterviewId,
      questionId: input.questionId,
      answerId: answer.id,
      score: processing.evaluation.score,
      technicalAccuracy: processing.evaluation.technicalAccuracy,
      communicationScore: processing.evaluation.communicationScore,
      confidenceScore: processing.evaluation.confidenceScore,
      problemSolvingScore: processing.evaluation.problemSolvingScore,
      completenessScore: processing.evaluation.completenessScore,
      bestPracticesScore: processing.evaluation.bestPracticesScore,
      strengths: processing.evaluation.strengths,
      weaknesses: processing.evaluation.weaknesses,
      improvements: processing.evaluation.improvements,
      idealAnswerSummary: processing.evaluation.idealAnswerSummary,
      feedback: processing.evaluation.feedback,
      nextAction: resolvedAction,
    },
  });

  let nextQuestion = null;
  let sessionStatus: VoiceSessionStatus = 'SPEAKING';

  if (!complete && processing.nextQuestion && resolvedAction !== 'end_interview') {
    const nq = processing.nextQuestion;
    transcript = appendToTranscript(
      transcript,
      createTranscriptEntry('interviewer', nq.spokenText)
    );

    const created = await prisma.voiceQuestion.create({
      data: {
        voiceInterviewId: input.voiceInterviewId,
        question: nq.question,
        spokenText: nq.spokenText,
        topic: nq.topic,
        difficulty: nq.difficulty,
        questionType: mapQuestionType(resolvedAction),
        isFollowUp: isFollowUp(resolvedAction),
        orderIndex: interview.questions.length,
      },
    });
    nextQuestion = formatQuestion(created);
  } else {
    sessionStatus = 'COMPLETED';
    await completeVoiceInterview(input.voiceInterviewId, userId);
  }

  const allScores = [
    ...interview.answers.map((a) => a.feedback?.score ?? 0),
    processing.evaluation.score,
  ];
  const currentScore = computeRunningAverage(allScores);

  await prisma.voiceInterview.update({
    where: { id: input.voiceInterviewId },
    data: {
      transcript: toJsonTranscript(transcript),
      sessionStatus: complete ? 'COMPLETED' : 'SPEAKING',
      status: complete ? 'COMPLETED' : 'IN_PROGRESS',
    },
  });

  return {
    feedback: {
      ...feedback,
      evaluation: processing.evaluation,
    },
    currentScore,
    nextQuestion,
    sessionStatus: complete ? 'COMPLETED' : sessionStatus,
    isComplete: complete,
    progress: {
      answered: answeredCount,
      total: MAX_VOICE_QUESTIONS,
    },
  };
}

export async function endInterview(userId: string, input: EndVoiceInterviewInput) {
  const interview = await prisma.voiceInterview.findFirst({
    where: { id: input.voiceInterviewId, userId },
    include: { answers: true },
  });

  if (!interview) throw new NotFoundError('Voice interview not found');
  if (interview.status === 'COMPLETED') {
    return getVoiceInterview(userId, input.voiceInterviewId);
  }

  if (interview.answers.length === 0) {
    throw new AppError('Cannot end interview without at least one answer', 400);
  }

  await completeVoiceInterview(input.voiceInterviewId, userId);
  return getVoiceInterview(userId, input.voiceInterviewId);
}

export async function getVoiceInterview(userId: string, voiceInterviewId: string) {
  const interview = await prisma.voiceInterview.findFirst({
    where: { id: voiceInterviewId, userId },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      answers: {
        orderBy: { createdAt: 'asc' },
        include: { feedback: true, question: true },
      },
      feedbacks: { orderBy: { createdAt: 'asc' } },
      resume: { select: { id: true, fileName: true } },
      jobDescriptionRef: { select: { id: true, title: true, company: true } },
    },
  });

  if (!interview) throw new NotFoundError('Voice interview not found');

  const unanswered = interview.questions.find(
    (q) => !interview.answers.some((a) => a.questionId === q.id)
  );

  return {
    ...formatVoiceInterview(interview),
    currentQuestion: unanswered ? formatQuestion(unanswered) : null,
    transcript: parseTranscript(interview.transcript),
    speechConfig: await getSpeechConfig(interview.id, userId),
  };
}

export async function getVoiceHistory(userId: string) {
  const interviews = await prisma.voiceInterview.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      resume: { select: { fileName: true } },
      jobDescriptionRef: { select: { title: true, company: true } },
      questions: { select: { id: true } },
      answers: { select: { id: true } },
    },
  });

  return interviews.map((i) => ({
    id: i.id,
    date: i.createdAt,
    interviewType: i.interviewType,
    difficulty: i.difficulty,
    status: i.status,
    overallScore: i.overallScore,
    technicalScore: i.technicalScore,
    communicationScore: i.communicationScore,
    confidenceScore: i.confidenceScore,
    questionsAttempted: i.answers.length,
    totalQuestions: i.questions.length,
    durationSeconds: i.durationSeconds,
    jobDescription: i.jobDescriptionRef
      ? `${i.jobDescriptionRef.title} at ${i.jobDescriptionRef.company}`
      : 'Unknown',
    resumeUsed: i.resume?.fileName ?? 'Unknown',
  }));
}

export async function getVoiceStatistics(userId: string) {
  const interviews = await prisma.voiceInterview.findMany({
    where: { userId, status: 'COMPLETED' },
    include: { answers: { include: { feedback: true } } },
  });

  if (interviews.length === 0) {
    return {
      totalCompleted: 0,
      averageOverallScore: null,
      averageCommunicationScore: null,
      averageConfidenceScore: null,
      averageDurationSeconds: null,
    };
  }

  const avg = (vals: number[]) =>
    vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;

  return {
    totalCompleted: interviews.length,
    averageOverallScore: avg(interviews.map((i) => i.overallScore ?? 0).filter(Boolean)),
    averageCommunicationScore: avg(
      interviews.map((i) => i.communicationScore ?? 0).filter(Boolean)
    ),
    averageConfidenceScore: avg(
      interviews.map((i) => i.confidenceScore ?? 0).filter(Boolean)
    ),
    averageDurationSeconds: avg(
      interviews.map((i) => i.durationSeconds ?? 0).filter(Boolean)
    ),
  };
}

export async function getLiveKitToken(userId: string, voiceInterviewId: string) {
  const interview = await prisma.voiceInterview.findFirst({
    where: { id: voiceInterviewId, userId },
    select: { id: true },
  });

  if (!interview) {
    throw new NotFoundError('Voice interview not found');
  }

  const speechConfig = await getSpeechConfig(interview.id, userId);
  return speechConfig;
}

function formatQuestion(q: {
  id: string;
  question: string;
  spokenText: string | null;
  topic: string | null;
  difficulty: string | null;
  questionType: string;
  isFollowUp: boolean;
  orderIndex: number;
}) {
  return {
    id: q.id,
    question: q.question,
    spokenText: q.spokenText ?? q.question,
    topic: q.topic,
    difficulty: q.difficulty,
    questionType: q.questionType,
    isFollowUp: q.isFollowUp,
    orderIndex: q.orderIndex,
  };
}

function formatVoiceInterview(interview: {
  id: string;
  userId: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  interviewType: string | null;
  difficulty: string | null;
  status: string;
  sessionStatus: string;
  overallScore: number | null;
  technicalScore: number | null;
  communicationScore: number | null;
  confidenceScore: number | null;
  problemSolvingScore: number | null;
  report: unknown;
  durationSeconds: number | null;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  questions?: Array<{
    id: string;
    question: string;
    spokenText: string | null;
    topic: string | null;
    difficulty: string | null;
    questionType: string;
    isFollowUp: boolean;
    orderIndex: number;
  }>;
  answers?: Array<unknown>;
  resume?: { id: string; fileName: string } | null;
  jobDescriptionRef?: { id: string; title: string; company: string } | null;
}) {
  return {
    id: interview.id,
    resumeId: interview.resumeId,
    jobDescriptionId: interview.jobDescriptionId,
    interviewType: interview.interviewType,
    difficulty: interview.difficulty,
    status: interview.status,
    sessionStatus: interview.sessionStatus,
    overallScore: interview.overallScore,
    technicalScore: interview.technicalScore,
    communicationScore: interview.communicationScore,
    confidenceScore: interview.confidenceScore,
    problemSolvingScore: interview.problemSolvingScore,
    report: interview.report,
    durationSeconds: interview.durationSeconds,
    startedAt: interview.startedAt,
    completedAt: interview.completedAt,
    createdAt: interview.createdAt,
    resume: interview.resume,
    jobDescription: interview.jobDescriptionRef,
    questions: (interview.questions ?? []).map(formatQuestion),
    answersCount: interview.answers?.length ?? 0,
  };
}
