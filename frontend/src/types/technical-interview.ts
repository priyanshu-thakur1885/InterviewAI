export interface TechnicalInterviewQuestion {
  id: string;
  question: string;
  topic: string | null;
  difficulty: string | null;
  questionType: string | null;
  hints: string[];
  orderIndex: number;
}

export interface TechnicalInterviewAnswer {
  id: string;
  questionId: string;
  answer: string;
  aiScore: number | null;
  score: number | null;
  feedback: string | null;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  idealAnswerSummary: string | null;
}

export interface InterviewReport {
  overallScore: number;
  averageScore: number;
  topicScores: Array<{ topic: string; averageScore: number }>;
  strongTopics: string[];
  weakTopics: string[];
  recommendedSkills: string[];
  aiInterviewSummary: string;
  hiringRecommendation: string;
  overallRating: string;
}

export interface TechnicalInterview {
  id: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  jobTitle: string | null;
  difficulty: string | null;
  status: string;
  overallScore: number | null;
  feedback: string | null;
  report: InterviewReport | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  resume: { id: string; fileName: string } | null;
  jobDescription: { id: string; title: string; company: string } | null;
  questions: TechnicalInterviewQuestion[];
  answers: TechnicalInterviewAnswer[];
}

export interface InterviewHistoryItem {
  id: string;
  date: string;
  resumeUsed: string;
  resumeId: string | null;
  jobDescription: string;
  jobDescriptionId: string | null;
  overallScore: number | null;
  averageScore: number | null;
  difficulty: string | null;
  status: string;
  totalQuestions: number;
  answeredQuestions: number;
}

export interface AnswerSubmissionResult extends TechnicalInterviewAnswer {
  evaluation: {
    score: number;
    strengths: string[];
    weaknesses: string[];
    improvements: string[];
    idealAnswerSummary: string;
    feedback: string;
  };
}
