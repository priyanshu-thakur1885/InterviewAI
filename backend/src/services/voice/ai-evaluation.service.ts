import {
  generateVoiceFirstQuestion,
  processVoiceAnswer,
  generateVoiceInterviewSummary,
} from '../ai/ai.service';
import type {
  VoiceInterviewContext,
  VoiceQuestionResult,
  VoiceAnswerProcessing,
  VoiceInterviewReport,
} from '../../types/voice.types';

export async function generateFirstQuestion(
  ctx: VoiceInterviewContext
): Promise<VoiceQuestionResult> {
  return generateVoiceFirstQuestion(ctx);
}

export async function evaluateAnswerAndDecideNext(
  ctx: VoiceInterviewContext,
  question: string,
  topic: string,
  difficulty: string,
  transcript: string,
  conversationHistory: string,
  answeredCount: number,
  maxQuestions: number
): Promise<VoiceAnswerProcessing> {
  return processVoiceAnswer(
    ctx,
    question,
    topic,
    difficulty,
    transcript,
    conversationHistory,
    answeredCount,
    maxQuestions
  );
}

export async function generateFinalReport(
  interviewData: string
): Promise<VoiceInterviewReport> {
  return generateVoiceInterviewSummary(interviewData);
}
