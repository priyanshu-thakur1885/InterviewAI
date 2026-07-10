import { Request } from 'express';
import { TokenPayload } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
}

export interface ModuleStatistics {
  total: number;
  completed: number;
  averageScore: number | null;
}

export interface DashboardData {
  welcome: {
    firstName: string;
    lastName: string;
  };
  statistics: {
    totalInterviews: number;
    completedInterviews: number;
    averageScore: number | null;
    totalQuestionsAnswered: number;
  };
  unifiedStatistics: {
    totalSessions: number;
    completedSessions: number;
    averageScore: number | null;
    legacy: ModuleStatistics;
    technical: ModuleStatistics;
    coding: ModuleStatistics;
    voice: ModuleStatistics & {
      averageCommunicationScore: number | null;
      averageConfidenceScore: number | null;
    };
  };
  recentInterviews: Array<{
    id: string;
    jobTitle: string | null;
    status: string;
    overallScore: number | null;
    interviewMode: string;
    createdAt: Date;
    completedAt: Date | null;
  }>;
  resumeStatus: {
    hasResume: boolean;
    latestResume: {
      id: string;
      fileName: string;
      uploadedAt: Date;
    } | null;
  };
  profileCompletion: {
    percentage: number;
    missing: string[];
  };
  recommendations: string[];
}

export interface InterviewQuestionInput {
  question: string;
  category: string;
  difficulty: string;
  orderIndex: number;
}

export interface AnswerEvaluation {
  score: number;
  feedback: string;
}
