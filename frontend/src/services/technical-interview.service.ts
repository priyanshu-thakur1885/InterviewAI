import { apiRequest } from './api';
import type {
  TechnicalInterview,
  InterviewHistoryItem,
  AnswerSubmissionResult,
} from '@/types/technical-interview';

export async function generateInterview(data: {
  resumeId: string;
  jobDescriptionId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
}): Promise<TechnicalInterview> {
  return apiRequest<TechnicalInterview>('/interview/generate', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function submitInterviewAnswer(data: {
  interviewId: string;
  questionId: string;
  answer: string;
}): Promise<AnswerSubmissionResult> {
  return apiRequest<AnswerSubmissionResult>('/interview/answer', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getTechnicalInterview(id: string): Promise<TechnicalInterview> {
  return apiRequest<TechnicalInterview>(`/interview/${id}`);
}

export async function getInterviewHistory(): Promise<InterviewHistoryItem[]> {
  return apiRequest<InterviewHistoryItem[]>('/interview/history');
}
