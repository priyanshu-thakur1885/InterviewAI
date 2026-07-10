export type CodingLanguage = 'cpp' | 'java' | 'python' | 'javascript' | 'typescript';

export interface CodingExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  description?: string;
}

export interface CodingQuestion {
  id: string;
  title: string;
  description: string;
  inputFormat: string | null;
  outputFormat: string | null;
  difficulty: string | null;
  topic: string | null;
  constraints: string[];
  examples: CodingExample[];
  visibleTestCases: CodingTestCase[];
  starterCode: Record<CodingLanguage, string>;
  expectedTimeComplexity: string | null;
  expectedSpaceComplexity: string | null;
  hints: string[];
  orderIndex: number;
}

export interface TestCaseResult {
  testCaseIndex: number;
  isHidden: boolean;
  passed: boolean;
  reason: string;
}

export interface CodingSubmission {
  id: string;
  questionId: string;
  language: CodingLanguage;
  code: string;
  explanation: string | null;
  aiScore: number | null;
  correctness: number | null;
  timeComplexityScore: number | null;
  spaceComplexityScore: number | null;
  cleanCodeScore: number | null;
  optimizationScore: number | null;
  feedback: string | null;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  testCaseResults: TestCaseResult[] | null;
  complexityAnalysis: string | null;
  alternativeApproach: string | null;
  industryBestPractice: string | null;
  createdAt: string;
}

export interface CodingAssessmentReport {
  overallScore: number;
  averageScore: number;
  questionScores: Array<{
    title: string;
    topic: string;
    score: number;
    language: string;
  }>;
  strongTopics: string[];
  weakTopics: string[];
  difficultyPerformance: Array<{ difficulty: string; averageScore: number }>;
  languagePerformance: Array<{ language: string; averageScore: number }>;
  codingTrend: string;
  problemSolvingTrend: string;
  complexityHandling: string;
  recommendedDsaTopics: string[];
  recommendedLearningRoadmap: string[];
  bestPractices: string[];
  recommendedImprovements: string[];
  hiringRecommendation: string;
  aiSummary: string;
}

export interface CodingAssessment {
  id: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  difficulty: string | null;
  status: string;
  overallScore: number | null;
  report: CodingAssessmentReport | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  resume: { id: string; fileName: string } | null;
  jobDescription: { id: string; title: string; company: string } | null;
  questions: CodingQuestion[];
  submissions: CodingSubmission[];
}

export interface CodingHistoryItem {
  id: string;
  date: string;
  difficulty: string | null;
  language: string;
  overallScore: number | null;
  averageScore: number | null;
  status: string;
  totalQuestions: number;
  questionsAttempted: number;
  timeTakenMs: number | null;
  resumeUsed: string;
  jobDescription: string;
}

export const LANGUAGE_OPTIONS: Array<{ value: CodingLanguage; label: string }> = [
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
];

export const MONACO_LANGUAGE_MAP: Record<CodingLanguage, string> = {
  cpp: 'cpp',
  java: 'java',
  python: 'python',
  javascript: 'javascript',
  typescript: 'typescript',
};
