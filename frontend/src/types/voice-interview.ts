export type VoiceSessionStatus =
  | 'WAITING'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'EVALUATING'
  | 'COMPLETED';

export type VoiceInterviewType =
  | 'Frontend'
  | 'Backend'
  | 'DSA'
  | 'React'
  | 'Node'
  | 'System Design'
  | 'AI Engineer'
  | 'Mixed';

export interface TranscriptEntry {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
}

export interface VoiceQuestion {
  id: string;
  question: string;
  spokenText: string;
  topic: string | null;
  difficulty: string | null;
  questionType: string;
  isFollowUp: boolean;
  orderIndex: number;
}

export interface VoiceEvaluation {
  score: number;
  technicalAccuracy: number;
  communicationScore: number;
  confidenceScore: number;
  problemSolvingScore: number;
  completenessScore: number;
  bestPracticesScore: number;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswerSummary: string;
  feedback: string;
}

export interface VoiceFeedback {
  id: string;
  questionId: string;
  score: number;
  feedback: string | null;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswerSummary: string | null;
  evaluation?: VoiceEvaluation;
}

export interface VoiceInterviewReport {
  overallTechnicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  problemSolvingScore: number;
  overallRecommendation: string;
  aiSummary: string;
  learningSuggestions: string[];
  speakingConfidenceTrend: string;
  averageAnswerLength: number;
  technicalAccuracyTrend: string;
  communicationTrend: string;
  improvementTrend: string;
}

export interface VoiceInterview {
  id: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  interviewType: string | null;
  difficulty: string | null;
  status: string;
  sessionStatus: VoiceSessionStatus;
  overallScore: number | null;
  technicalScore: number | null;
  communicationScore: number | null;
  confidenceScore: number | null;
  problemSolvingScore: number | null;
  report: VoiceInterviewReport | null;
  durationSeconds: number | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  resume: { id: string; fileName: string } | null;
  jobDescription: { id: string; title: string; company: string } | null;
  questions: VoiceQuestion[];
  answersCount: number;
  currentQuestion?: VoiceQuestion | null;
  transcript?: TranscriptEntry[];
  maxQuestions?: number;
  speechConfig?: { provider: 'browser' | 'livekit'; livekitUrl?: string; livekitToken?: string };
}

export interface VoiceHistoryItem {
  id: string;
  date: string;
  interviewType: string | null;
  difficulty: string | null;
  status: string;
  overallScore: number | null;
  technicalScore: number | null;
  communicationScore: number | null;
  confidenceScore: number | null;
  questionsAttempted: number;
  totalQuestions: number;
  durationSeconds: number | null;
  jobDescription: string;
  resumeUsed: string;
}

export interface VoiceStatistics {
  totalCompleted: number;
  averageOverallScore: number | null;
  averageCommunicationScore: number | null;
  averageConfidenceScore: number | null;
  averageDurationSeconds: number | null;
}

export const INTERVIEW_TYPES: VoiceInterviewType[] = [
  'Frontend',
  'Backend',
  'DSA',
  'React',
  'Node',
  'System Design',
  'AI Engineer',
  'Mixed',
];

export const SESSION_STATUS_LABELS: Record<VoiceSessionStatus, string> = {
  WAITING: 'Waiting',
  LISTENING: 'Listening...',
  THINKING: 'AI Thinking...',
  SPEAKING: 'Interviewer Speaking',
  EVALUATING: 'Evaluating Answer...',
  COMPLETED: 'Completed',
};
