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

export const codingDifficultyEnum = z.enum(['Easy', 'Medium', 'Hard', 'Mixed']);

const exampleSchema = z.object({
  input: z.string(),
  output: z.string(),
  explanation: z.string().optional(),
});

const testCaseSchema = z.object({
  input: z.string(),
  expectedOutput: z.string(),
  description: z.string().optional(),
});

const starterCodeSchema = z.object({
  cpp: z.string(),
  java: z.string(),
  python: z.string(),
  javascript: z.string(),
  typescript: z.string(),
});

export const generatedCodingQuestionSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  inputFormat: z.string(),
  outputFormat: z.string(),
  difficulty: difficultySchema,
  topic: z.string(),
  constraints: z.array(z.string()),
  examples: z.array(exampleSchema).min(1),
  visibleTestCases: z.array(testCaseSchema).min(2),
  hiddenTestCases: z.array(testCaseSchema).min(2),
  expectedTimeComplexity: z.string(),
  expectedSpaceComplexity: z.string(),
  hints: z.array(z.string()),
  starterCode: starterCodeSchema,
});

export const codingQuestionsResponseSchema = z.object({
  questions: z.array(generatedCodingQuestionSchema).length(5),
});

const testCaseResultSchema = z.object({
  testCaseIndex: z.number(),
  isHidden: z.boolean(),
  passed: z.boolean(),
  reason: z.string(),
});

export const codeEvaluationSchema = z.object({
  score: z.number().min(0).max(10),
  correctness: z.number().min(0).max(10),
  timeComplexityScore: z.number().min(0).max(10),
  spaceComplexityScore: z.number().min(0).max(10),
  cleanCodeScore: z.number().min(0).max(10),
  optimizationScore: z.number().min(0).max(10),
  complexityAnalysis: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  improvements: z.array(z.string()),
  alternativeApproach: z.string(),
  industryBestPractice: z.string(),
  feedback: z.string(),
  testCaseResults: z.array(testCaseResultSchema),
});

export const codingAssessmentReportSchema = z.object({
  overallScore: z.number().min(0).max(10),
  averageScore: z.number().min(0).max(10),
  questionScores: z.array(
    z.object({
      title: z.string(),
      topic: z.string(),
      score: z.number().min(0).max(10),
      language: z.string(),
    })
  ),
  strongTopics: z.array(z.string()),
  weakTopics: z.array(z.string()),
  difficultyPerformance: z.array(
    z.object({ difficulty: z.string(), averageScore: z.number().min(0).max(10) })
  ),
  languagePerformance: z.array(
    z.object({ language: z.string(), averageScore: z.number().min(0).max(10) })
  ),
  codingTrend: z.string(),
  problemSolvingTrend: z.string(),
  complexityHandling: z.string(),
  recommendedDsaTopics: z.array(z.string()),
  recommendedLearningRoadmap: z.array(z.string()),
  bestPractices: z.array(z.string()),
  recommendedImprovements: z.array(z.string()),
  hiringRecommendation: z.string(),
  aiSummary: z.string(),
});

export type GeneratedCodingQuestion = z.infer<typeof generatedCodingQuestionSchema>;
export type CodeEvaluation = z.infer<typeof codeEvaluationSchema>;
export type CodingAssessmentReport = z.infer<typeof codingAssessmentReportSchema>;

export interface CodingAssessmentContext {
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

export const CODING_LANGUAGES = ['cpp', 'java', 'python', 'javascript', 'typescript'] as const;
export type CodingLanguage = (typeof CODING_LANGUAGES)[number];
