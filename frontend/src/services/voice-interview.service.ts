import { apiRequest } from './api';
import type {
  VoiceInterview,
  VoiceHistoryItem,
  VoiceStatistics,
  VoiceInterviewType,
  VoiceFeedback,
  VoiceQuestion,
  VoiceSessionStatus,
} from '@/types/voice-interview';

export async function startVoiceInterview(data: {
  resumeId: string;
  jobDescriptionId: string;
  interviewType: VoiceInterviewType;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
}): Promise<VoiceInterview> {
  return apiRequest<VoiceInterview>('/voice/start', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function submitVoiceAnswer(data: {
  voiceInterviewId: string;
  questionId: string;
  transcript: string;
  durationSeconds?: number;
}): Promise<{
  feedback: VoiceFeedback;
  currentScore: number;
  nextQuestion: VoiceQuestion | null;
  sessionStatus: VoiceSessionStatus;
  isComplete: boolean;
  progress: { answered: number; total: number };
}> {
  return apiRequest('/voice/answer', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function endVoiceInterview(voiceInterviewId: string): Promise<VoiceInterview> {
  return apiRequest<VoiceInterview>('/voice/end', {
    method: 'POST',
    body: JSON.stringify({ voiceInterviewId }),
  });
}

export async function getVoiceInterview(id: string): Promise<VoiceInterview> {
  return apiRequest<VoiceInterview>(`/voice/${id}`);
}

export async function getVoiceHistory(): Promise<{
  items: VoiceHistoryItem[];
  stats: VoiceStatistics;
}> {
  return apiRequest('/voice/history');
}

export async function getLiveKitToken(id: string): Promise<{
  provider: 'browser' | 'livekit';
  livekitUrl?: string;
  livekitToken?: string;
}> {
  return apiRequest(`/voice/${id}/token`);
}
