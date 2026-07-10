import { apiRequest } from './api';
import type {
  CodingAssessment,
  CodingHistoryItem,
  CodingLanguage,
  CodingSubmission,
} from '@/types/coding-assessment';

export async function generateCodingAssessment(data: {
  resumeId: string;
  jobDescriptionId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
}): Promise<CodingAssessment> {
  return apiRequest<CodingAssessment>('/coding/generate', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function submitCodingSolution(data: {
  assessmentId: string;
  questionId: string;
  language: CodingLanguage;
  code: string;
  explanation?: string;
}): Promise<CodingSubmission & { evaluation: unknown }> {
  return apiRequest('/coding/submit', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getCodingAssessment(id: string): Promise<CodingAssessment> {
  return apiRequest<CodingAssessment>(`/coding/${id}`);
}

export async function getCodingHistory(): Promise<CodingHistoryItem[]> {
  return apiRequest<CodingHistoryItem[]>('/coding/history');
}
