import { z } from 'zod';

function normalizeDifficulty(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const lower = value.trim().toLowerCase();
  if (lower === 'easy') return 'Easy';
  if (lower === 'medium') return 'Medium';
  if (lower === 'hard') return 'Hard';
  return value;
}

export const interviewDifficultyEnum = z.enum(['Easy', 'Medium', 'Hard', 'Mixed']);

export const generatedQuestionSchema = z.object({
  question: z.string().min(10),
  topic: z.string(),
  difficulty: z.preprocess(normalizeDifficulty, z.enum(['Easy', 'Medium', 'Hard'])),
  questionType: z.string(),
  expectedAnswer: z.string(),
  hints: z.array(z.string()),
  evaluationCriteria: z.array(z.string()),
});

export const interviewQuestionsResponseSchema = z.object({
  questions: z.array(generatedQuestionSchema).length(12),
});

export const answerEvaluationSchema = z.object({
  score: z.number().min(0).max(10),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvements: z.array(z.string()),
  idealAnswerSummary: z.string(),
  feedback: z.string(),
});

export const interviewSummarySchema = z.object({
  overallScore: z.number().min(0).max(10),
  averageScore: z.number().min(0).max(10),
  topicScores: z.array(
    z.object({
      topic: z.string(),
      averageScore: z.number().min(0).max(10),
    })
  ),
  strongTopics: z.array(z.string()),
  weakTopics: z.array(z.string()),
  recommendedSkills: z.array(z.string()),
  aiInterviewSummary: z.string(),
  hiringRecommendation: z.string(),
  overallRating: z.string(),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;
export type AnswerEvaluation = z.infer<typeof answerEvaluationSchema>;
export type InterviewSummaryReport = z.infer<typeof interviewSummarySchema>;

export interface TechnicalInterviewContext {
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
}
