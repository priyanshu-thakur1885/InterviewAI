import { z } from 'zod';

function normalizeDifficulty(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const lower = value.trim().toLowerCase();
  if (lower === 'easy') return 'Easy';
  if (lower === 'medium') return 'Medium';
  if (lower === 'hard') return 'Hard';
  return value;
}

const difficultySchema = z.preprocess(
  normalizeDifficulty,
  z.enum(['Easy', 'Medium', 'Hard'])
);

export const VOICE_INTERVIEW_TYPES = [
  'Frontend',
  'Backend',
  'DSA',
  'React',
  'Node',
  'System Design',
  'AI Engineer',
  'Mixed',
] as const;

export const VOICE_SESSION_STATUSES = [
  'WAITING',
  'LISTENING',
  'THINKING',
  'SPEAKING',
  'EVALUATING',
  'COMPLETED',
] as const;

export const VOICE_NEXT_ACTIONS = [
  'follow_up_easier',
  'follow_up_harder',
  'clarification',
  'next_question',
  'end_interview',
] as const;

export type VoiceSessionStatus = (typeof VOICE_SESSION_STATUSES)[number];
export type VoiceNextAction = (typeof VOICE_NEXT_ACTIONS)[number];

export const voiceQuestionSchema = z.object({
  question: z.string().min(10),
  spokenText: z.string().min(5),
  topic: z.string(),
  difficulty: difficultySchema,
});

export const voiceEvaluationSchema = z.object({
  score: z.number().min(0).max(10),
  technicalAccuracy: z.number().min(0).max(10),
  communicationScore: z.number().min(0).max(10),
  confidenceScore: z.number().min(0).max(10),
  problemSolvingScore: z.number().min(0).max(10),
  completenessScore: z.number().min(0).max(10),
  bestPracticesScore: z.number().min(0).max(10),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvements: z.array(z.string()),
  idealAnswerSummary: z.string(),
  feedback: z.string(),
});

export const voiceNextQuestionSchema = z.object({
  question: z.string().min(10),
  spokenText: z.string().min(5),
  topic: z.string(),
  difficulty: difficultySchema,
  questionType: z.enum(['follow_up', 'clarification', 'next_question']),
});

export const voiceAnswerProcessingSchema = z.object({
  evaluation: voiceEvaluationSchema,
  nextAction: z.enum([
    'follow_up_easier',
    'follow_up_harder',
    'clarification',
    'next_question',
    'end_interview',
  ]),
  nextQuestion: voiceNextQuestionSchema.optional(),
});

export const voiceInterviewReportSchema = z.object({
  overallTechnicalScore: z.number().min(0).max(10),
  communicationScore: z.number().min(0).max(10),
  confidenceScore: z.number().min(0).max(10),
  problemSolvingScore: z.number().min(0).max(10),
  overallRecommendation: z.string(),
  aiSummary: z.string(),
  learningSuggestions: z.array(z.string()),
  speakingConfidenceTrend: z.string(),
  averageAnswerLength: z.number(),
  technicalAccuracyTrend: z.string(),
  communicationTrend: z.string(),
  improvementTrend: z.string(),
});

export type VoiceQuestionResult = z.infer<typeof voiceQuestionSchema>;
export type VoiceEvaluation = z.infer<typeof voiceEvaluationSchema>;
export type VoiceAnswerProcessing = z.infer<typeof voiceAnswerProcessingSchema>;
export type VoiceInterviewReport = z.infer<typeof voiceInterviewReportSchema>;

export interface TranscriptEntry {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
}

export interface VoiceInterviewContext {
  resumeText: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  skills: string[];
  programmingLanguages: string[];
  frameworks: string[];
  projects: Array<{ name: string; description: string; technologies: string[] }>;
  careerLevel: string;
  atsWeaknesses: string[];
  missingKeywords: string[];
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  interviewType: string;
  difficulty: string;
}

export interface SpeechProviderConfig {
  provider: 'browser' | 'livekit';
  livekitUrl?: string;
  livekitToken?: string;
}
