export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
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
    interviewMode?: string;
    createdAt: string;
    completedAt: string | null;
  }>;
  resumeStatus: {
    hasResume: boolean;
    latestResume: {
      id: string;
      fileName: string;
      uploadedAt: string;
    } | null;
  };
  profileCompletion: {
    percentage: number;
    missing: string[];
  };
  recommendations: string[];
}

export interface Resume {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType?: string;
  createdAt: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string | null;
  difficulty: string | null;
  orderIndex: number;
}

export interface InterviewAnswer {
  id: string;
  questionId: string;
  answer: string;
  score: number | null;
  feedback: string | null;
  question?: InterviewQuestion;
}

export interface Interview {
  id: string;
  jobTitle: string | null;
  jobDescription: string | null;
  interviewMode?: string;
  status: string;
  overallScore: number | null;
  feedback: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  questions: InterviewQuestion[];
  answers: InterviewAnswer[];
}

export interface InterviewFeedback {
  interviewId: string;
  jobTitle: string | null;
  overallScore: number | null;
  feedback: string | null;
  answers: Array<{
    questionId: string;
    question: string;
    answer: string;
    score: number | null;
    feedback: string | null;
  }>;
  completedAt: string | null;
}
