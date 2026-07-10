import { prisma } from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { CreateInterviewInput, SubmitAnswerInput } from '../validators/user.validator';
import { readResumeContent } from './resume.service';
import {
  generateInterviewQuestions,
  evaluateAnswer,
  updateUserAnalytics,
  generateOverallFeedback,
} from './interview.engine';

export async function createInterview(userId: string, input: CreateInterviewInput) {
  let resumeContent: string | null = null;

  if (input.resumeId) {
    const resume = await prisma.resume.findFirst({
      where: { id: input.resumeId, userId },
    });
    if (!resume) {
      throw new NotFoundError('Resume not found');
    }
    resumeContent = await readResumeContent(input.resumeId);
  } else {
    const latestResume = await prisma.resume.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    if (latestResume) {
      resumeContent = await readResumeContent(latestResume.id);
    }
  }

  const questionInputs = generateInterviewQuestions(
    input.jobTitle,
    input.jobDescription,
    resumeContent
  );

  const interview = await prisma.interview.create({
    data: {
      userId,
      resumeId: input.resumeId,
      jobTitle: input.jobTitle,
      jobDescription: input.jobDescription,
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      questions: {
        create: questionInputs,
      },
    },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
    },
  });

  await updateUserAnalytics(userId);

  return interview;
}

export async function getInterview(userId: string, interviewId: string) {
  const interview = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
    include: {
      questions: { orderBy: { orderIndex: 'asc' } },
      answers: {
        include: { question: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!interview) {
    throw new NotFoundError('Interview not found');
  }

  return interview;
}

export async function getUserInterviews(userId: string) {
  return prisma.interview.findMany({
    where: { userId, interviewMode: 'LEGACY' },
    orderBy: { createdAt: 'desc' },
    include: {
      questions: { select: { id: true } },
      answers: { select: { id: true, score: true } },
    },
  });
}

export async function submitAnswer(
  userId: string,
  interviewId: string,
  input: SubmitAnswerInput
) {
  const interview = await prisma.interview.findFirst({
    where: { id: interviewId, userId },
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

  const existingAnswer = await prisma.interviewAnswer.findFirst({
    where: { interviewId, questionId: input.questionId },
  });

  if (existingAnswer) {
    throw new AppError('Answer already submitted for this question', 400);
  }

  const evaluation = evaluateAnswer(question.question, input.answer, question.category);

  const answer = await prisma.interviewAnswer.create({
    data: {
      interviewId,
      questionId: input.questionId,
      answer: input.answer,
      score: evaluation.score,
      feedback: evaluation.feedback,
    },
  });

  const answeredCount = await prisma.interviewAnswer.count({
    where: { interviewId },
  });

  if (answeredCount >= interview.questions.length) {
    await completeInterview(userId, interviewId);
  }

  return answer;
}

async function completeInterview(userId: string, interviewId: string) {
  const answers = await prisma.interviewAnswer.findMany({
    where: { interviewId },
    include: { question: true },
  });

  const scores = answers.map((a) => a.score ?? 0);
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  const feedback = generateOverallFeedback(
    averageScore,
    answers.map((a) => ({
      question: a.question.question,
      score: a.score ?? 0,
      feedback: a.feedback ?? '',
    }))
  );

  await prisma.interview.update({
    where: { id: interviewId },
    data: {
      status: 'COMPLETED',
      overallScore: Math.round(averageScore * 100) / 100,
      feedback,
      completedAt: new Date(),
    },
  });

  await updateUserAnalytics(userId);
}

export async function getInterviewFeedback(userId: string, interviewId: string) {
  const interview = await getInterview(userId, interviewId);

  if (interview.status !== 'COMPLETED') {
    throw new AppError('Interview is not yet completed', 400);
  }

  return {
    interviewId: interview.id,
    jobTitle: interview.jobTitle,
    overallScore: interview.overallScore,
    feedback: interview.feedback,
    answers: interview.answers.map((a) => ({
      questionId: a.questionId,
      question: a.question.question,
      answer: a.answer,
      score: a.score,
      feedback: a.feedback,
    })),
    completedAt: interview.completedAt,
  };
}
