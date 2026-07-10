import { invokeStructured } from './langchain.service';
import {
  buildResumeProfilePrompt,
  buildAtsScorePrompt,
  buildJobMatchPrompt,
  buildInterviewQuestionsPrompt,
  buildAnswerEvaluationPrompt,
  buildInterviewSummaryPrompt,
  buildCodingQuestionsPrompt,
  buildCodeEvaluationPrompt,
  buildCodingAssessmentSummaryPrompt,
  buildVoiceFirstQuestionPrompt,
  buildVoiceAnswerProcessingPrompt,
  buildVoiceInterviewSummaryPrompt,
} from './prompt.service';
import {
  resumeProfileSchema,
  atsScoreSchema,
  jobMatchSchema,
  ResumeProfileResult,
  AtsScoreResult,
  JobMatchResult,
} from '../../types/ai.types';
import {
  interviewQuestionsResponseSchema,
  answerEvaluationSchema,
  interviewSummarySchema,
  TechnicalInterviewContext,
  GeneratedQuestion,
  AnswerEvaluation,
  InterviewSummaryReport,
} from '../../types/interview.types';
import {
  codingQuestionsResponseSchema,
  codeEvaluationSchema,
  codingAssessmentReportSchema,
  CodingAssessmentContext,
  GeneratedCodingQuestion,
  CodeEvaluation,
  CodingAssessmentReport,
} from '../../types/coding.types';
import {
  voiceQuestionSchema,
  voiceAnswerProcessingSchema,
  voiceInterviewReportSchema,
  VoiceInterviewContext,
  VoiceQuestionResult,
  VoiceAnswerProcessing,
  VoiceInterviewReport,
} from '../../types/voice.types';

export async function analyzeResumeProfile(resumeText: string): Promise<ResumeProfileResult> {
  const { system, human } = buildResumeProfilePrompt(resumeText);
  return invokeStructured(system, human, resumeProfileSchema);
}

export async function calculateAtsScore(resumeText: string): Promise<AtsScoreResult> {
  const { system, human } = buildAtsScorePrompt(resumeText);
  return invokeStructured(system, human, atsScoreSchema);
}

export async function matchResumeToJob(
  resumeText: string,
  jobTitle: string,
  company: string,
  jobDescription: string
): Promise<JobMatchResult> {
  const { system, human } = buildJobMatchPrompt(resumeText, jobTitle, company, jobDescription);
  return invokeStructured(system, human, jobMatchSchema);
}

function validateQuestionDistribution(questions: GeneratedQuestion[]): void {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  questions.forEach((q) => {
    counts[q.difficulty]++;
  });
  if (counts.Easy !== 4 || counts.Medium !== 4 || counts.Hard !== 4) {
    throw new Error(
      `Invalid question distribution: Easy=${counts.Easy}, Medium=${counts.Medium}, Hard=${counts.Hard}`
    );
  }
}

export async function generateTechnicalQuestions(
  ctx: TechnicalInterviewContext,
  difficulty: string
): Promise<GeneratedQuestion[]> {
  const { system, human } = buildInterviewQuestionsPrompt(ctx, difficulty);
  const result = await invokeStructured(system, human, interviewQuestionsResponseSchema);
  validateQuestionDistribution(result.questions);
  return result.questions;
}

export async function evaluateTechnicalAnswer(
  question: string,
  topic: string,
  difficulty: string,
  expectedAnswer: string,
  evaluationCriteria: string[],
  candidateAnswer: string
): Promise<AnswerEvaluation> {
  const { system, human } = buildAnswerEvaluationPrompt(
    question,
    topic,
    difficulty,
    expectedAnswer,
    evaluationCriteria,
    candidateAnswer
  );
  return invokeStructured(system, human, answerEvaluationSchema);
}

export async function generateInterviewSummary(
  interviewData: string
): Promise<InterviewSummaryReport> {
  const { system, human } = buildInterviewSummaryPrompt(interviewData);
  return invokeStructured(system, human, interviewSummarySchema);
}

function validateCodingQuestionDistribution(
  questions: GeneratedCodingQuestion[],
  difficulty: string
): void {
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  questions.forEach((q) => {
    counts[q.difficulty]++;
  });

  if (difficulty === 'Mixed') {
    if (counts.Easy !== 2 || counts.Medium !== 2 || counts.Hard !== 1) {
      throw new Error(
        `Invalid Mixed distribution: Easy=${counts.Easy}, Medium=${counts.Medium}, Hard=${counts.Hard}`
      );
    }
    return;
  }

  const expected = difficulty as 'Easy' | 'Medium' | 'Hard';
  if (counts[expected] !== 5) {
    throw new Error(`Invalid ${difficulty} distribution: expected 5, got ${counts[expected]}`);
  }
}

export async function generateCodingQuestions(
  ctx: CodingAssessmentContext,
  difficulty: string
): Promise<GeneratedCodingQuestion[]> {
  const { system, human } = buildCodingQuestionsPrompt(ctx, difficulty);
  const result = await invokeStructured(system, human, codingQuestionsResponseSchema);
  validateCodingQuestionDistribution(result.questions, difficulty);
  return result.questions;
}

export async function evaluateCodingSubmission(
  question: Parameters<typeof buildCodeEvaluationPrompt>[0],
  language: string,
  code: string,
  explanation: string | null
): Promise<CodeEvaluation> {
  const { system, human } = buildCodeEvaluationPrompt(question, language, code, explanation);
  return invokeStructured(system, human, codeEvaluationSchema);
}

export async function generateCodingAssessmentSummary(
  assessmentData: string
): Promise<CodingAssessmentReport> {
  const { system, human } = buildCodingAssessmentSummaryPrompt(assessmentData);
  return invokeStructured(system, human, codingAssessmentReportSchema);
}

export async function generateVoiceFirstQuestion(
  ctx: VoiceInterviewContext
): Promise<VoiceQuestionResult> {
  const { system, human } = buildVoiceFirstQuestionPrompt(ctx);
  return invokeStructured(system, human, voiceQuestionSchema);
}

export async function processVoiceAnswer(
  ctx: VoiceInterviewContext,
  question: string,
  topic: string,
  difficulty: string,
  transcript: string,
  conversationHistory: string,
  answeredCount: number,
  maxQuestions: number
): Promise<VoiceAnswerProcessing> {
  const { system, human } = buildVoiceAnswerProcessingPrompt(
    ctx,
    question,
    topic,
    difficulty,
    transcript,
    conversationHistory,
    answeredCount,
    maxQuestions
  );
  return invokeStructured(system, human, voiceAnswerProcessingSchema);
}

export async function generateVoiceInterviewSummary(
  interviewData: string
): Promise<VoiceInterviewReport> {
  const { system, human } = buildVoiceInterviewSummaryPrompt(interviewData);
  return invokeStructured(system, human, voiceInterviewReportSchema);
}
