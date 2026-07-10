import { apiRequest, setTokens, clearTokens } from './api';
import type {
  AuthResponse,
  User,
  DashboardData,
  Resume,
  Interview,
  InterviewFeedback,
} from '@/types';

export async function signup(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  setTokens(result.tokens.accessToken, result.tokens.refreshToken);
  return result;
}

export async function login(data: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  setTokens(result.tokens.accessToken, result.tokens.refreshToken);
  return result;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    clearTokens();
  }
}

export async function getProfile(): Promise<User> {
  return apiRequest<User>('/user/profile');
}

export async function updateProfile(data: {
  firstName?: string;
  lastName?: string;
}): Promise<User> {
  return apiRequest<User>('/user/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/dashboard');
}

export async function uploadResume(file: File): Promise<Resume> {
  const formData = new FormData();
  formData.append('resume', file);
  return apiRequest<Resume>('/resumes/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function getResumes(): Promise<Resume[]> {
  return apiRequest<Resume[]>('/resumes');
}

export async function deleteResume(id: string): Promise<void> {
  await apiRequest(`/resumes/${id}`, { method: 'DELETE' });
}

export async function createInterview(data: {
  jobTitle: string;
  jobDescription: string;
  resumeId?: string;
}): Promise<Interview> {
  return apiRequest<Interview>('/interviews', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getInterviews(): Promise<Interview[]> {
  return apiRequest<Interview[]>('/interviews');
}

export async function getInterview(id: string): Promise<Interview> {
  return apiRequest<Interview>(`/interviews/${id}`);
}

export async function submitAnswer(
  interviewId: string,
  data: { questionId: string; answer: string }
): Promise<Interview['answers'][0]> {
  return apiRequest(`/interviews/${interviewId}/answers`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getInterviewFeedback(id: string): Promise<InterviewFeedback> {
  return apiRequest<InterviewFeedback>(`/interviews/${id}/feedback`);
}
