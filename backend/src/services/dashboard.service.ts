import { prisma } from '../config/database';
import { DashboardData, ModuleStatistics } from '../types';

const TECHNICAL_MODE = 'TECHNICAL';

function avg(vals: number[]): number | null {
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

function toPercentScore(score: number | null): number | null {
  if (score === null) return null;
  return score <= 10 ? score * 10 : score;
}

async function getLegacyStats(userId: string): Promise<ModuleStatistics> {
  const analytics = await prisma.analytics.findUnique({ where: { userId } });
  return {
    total: analytics?.totalInterviews ?? 0,
    completed: analytics?.completedInterviews ?? 0,
    averageScore: analytics?.averageScore ?? null,
  };
}

async function getTechnicalStats(userId: string): Promise<ModuleStatistics> {
  const interviews = await prisma.interview.findMany({
    where: { userId, interviewMode: TECHNICAL_MODE },
    include: {
      answers: { select: { aiScore: true } },
    },
  });

  const completed = interviews.filter((i) => i.status === 'COMPLETED');
  const scores = completed
    .map((i) => {
      if (i.report && typeof i.report === 'object' && 'averageScore' in i.report) {
        return toPercentScore((i.report as { averageScore: number }).averageScore);
      }
      if (i.overallScore !== null) return toPercentScore(i.overallScore);
      if (i.answers.length === 0) return null;
      const answerAvg =
        i.answers.reduce((sum, a) => sum + (a.aiScore ?? 0), 0) / i.answers.length;
      return toPercentScore(answerAvg);
    })
    .filter((s): s is number => s !== null);

  return {
    total: interviews.length,
    completed: completed.length,
    averageScore: avg(scores),
  };
}

async function getCodingStats(userId: string): Promise<ModuleStatistics> {
  const assessments = await prisma.codingAssessment.findMany({
    where: { userId },
    include: { submissions: { select: { aiScore: true } } },
  });

  const completed = assessments.filter((a) => a.status === 'COMPLETED');
  const scores = completed
    .map((a) => {
      if (a.report && typeof a.report === 'object' && 'averageScore' in a.report) {
        return toPercentScore((a.report as { averageScore: number }).averageScore);
      }
      if (a.overallScore !== null) return toPercentScore(a.overallScore);
      if (a.submissions.length === 0) return null;
      const subAvg =
        a.submissions.reduce((sum, s) => sum + (s.aiScore ?? 0), 0) / a.submissions.length;
      return toPercentScore(subAvg);
    })
    .filter((s): s is number => s !== null);

  return {
    total: assessments.length,
    completed: completed.length,
    averageScore: avg(scores),
  };
}

async function getVoiceStats(userId: string): Promise<
  ModuleStatistics & {
    averageCommunicationScore: number | null;
    averageConfidenceScore: number | null;
  }
> {
  const interviews = await prisma.voiceInterview.findMany({
    where: { userId },
  });

  const completed = interviews.filter((i) => i.status === 'COMPLETED');
  const overallScores = completed
    .map((i) => toPercentScore(i.overallScore))
    .filter((s): s is number => s !== null);
  const commScores = completed
    .map((i) => i.communicationScore)
    .filter((s): s is number => s !== null);
  const confScores = completed
    .map((i) => i.confidenceScore)
    .filter((s): s is number => s !== null);

  return {
    total: interviews.length,
    completed: completed.length,
    averageScore: avg(overallScores),
    averageCommunicationScore: avg(commScores),
    averageConfidenceScore: avg(confScores),
  };
}

function computeUnifiedAverage(modules: ModuleStatistics[]): number | null {
  const withScores = modules.filter((m) => m.averageScore !== null && m.completed > 0);
  if (withScores.length === 0) return null;
  const weighted = withScores.reduce(
    (acc, m) => ({
      sum: acc.sum + (m.averageScore ?? 0) * m.completed,
      count: acc.count + m.completed,
    }),
    { sum: 0, count: 0 }
  );
  return weighted.count ? weighted.sum / weighted.count : null;
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [user, analytics, recentInterviews, latestResume, legacy, technical, coding, voice] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.analytics.findUnique({ where: { userId } }),
      prisma.interview.findMany({
        where: { userId, interviewMode: 'LEGACY' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          jobTitle: true,
          status: true,
          overallScore: true,
          interviewMode: true,
          createdAt: true,
          completedAt: true,
        },
      }),
      prisma.resume.findFirst({
        where: { userId, isActive: true },
        orderBy: { createdAt: 'desc' },
        select: { id: true, fileName: true, createdAt: true },
      }),
      getLegacyStats(userId),
      getTechnicalStats(userId),
      getCodingStats(userId),
      getVoiceStats(userId),
    ]);

  if (!user) {
    throw new Error('User not found');
  }

  const totalSessions = legacy.total + technical.total + coding.total + voice.total;
  const completedSessions =
    legacy.completed + technical.completed + coding.completed + voice.completed;

  const unifiedStatistics = {
    totalSessions,
    completedSessions,
    averageScore: computeUnifiedAverage([legacy, technical, coding, voice]),
    legacy,
    technical,
    coding,
    voice,
  };

  const missing: string[] = [];
  if (!latestResume) missing.push('Upload resume');
  if (completedSessions === 0) missing.push('Complete first interview');
  if (!user.firstName || !user.lastName) missing.push('Complete profile');

  let profilePercentage = 100;
  if (!latestResume) profilePercentage -= 30;
  if (completedSessions === 0) profilePercentage -= 40;
  if (missing.includes('Complete profile')) profilePercentage -= 30;

  const recommendations: string[] = [];
  if (!latestResume) {
    recommendations.push('Upload your resume to get personalized interview questions');
  }
  if (technical.completed === 0) {
    recommendations.push('Try the AI Technical Interview for 12 Gemini-powered questions');
  }
  if (coding.completed === 0) {
    recommendations.push('Practice with the Coding Assessment — 5 problems with Monaco editor');
  }
  if (voice.completed === 0) {
    recommendations.push('Take a Voice Interview to practice spoken technical answers');
  }
  if (unifiedStatistics.averageScore !== null && unifiedStatistics.averageScore < 70) {
    recommendations.push('Review feedback from past sessions — your average score is below 70%');
  }
  if (recommendations.length === 0) {
    recommendations.push('Start a new AI interview to practice for your target role');
    recommendations.push('Review feedback from your previous interviews');
  }

  return {
    welcome: {
      firstName: user.firstName,
      lastName: user.lastName,
    },
    statistics: {
      totalInterviews: analytics?.totalInterviews ?? 0,
      completedInterviews: analytics?.completedInterviews ?? 0,
      averageScore: analytics?.averageScore ?? null,
      totalQuestionsAnswered: analytics?.totalQuestionsAnswered ?? 0,
    },
    unifiedStatistics,
    recentInterviews,
    resumeStatus: {
      hasResume: !!latestResume,
      latestResume: latestResume
        ? {
            id: latestResume.id,
            fileName: latestResume.fileName,
            uploadedAt: latestResume.createdAt,
          }
        : null,
    },
    profileCompletion: {
      percentage: Math.max(profilePercentage, 0),
      missing,
    },
    recommendations,
  };
}
