import { apiRequest } from './api';
import type { JobDescriptionItem, JobMatch } from '@/types/profile';

export async function listJobDescriptions(): Promise<JobDescriptionItem[]> {
  return apiRequest<JobDescriptionItem[]>('/job-description');
}

export async function getJobDescription(id: string): Promise<JobDescriptionItem> {
  return apiRequest<JobDescriptionItem>(`/job-description/${id}`);
}

export async function createJobDescription(data: {
  title: string;
  company: string;
  description: string;
}): Promise<JobDescriptionItem> {
  return apiRequest<JobDescriptionItem>('/job-description', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateJobDescription(
  id: string,
  data: Partial<{ title: string; company: string; description: string }>
): Promise<JobDescriptionItem> {
  return apiRequest<JobDescriptionItem>(`/job-description/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function replaceJobDescription(
  id: string,
  data: { title: string; company: string; description: string }
): Promise<JobDescriptionItem> {
  return apiRequest<JobDescriptionItem>(`/job-description/${id}/replace`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteJobDescription(id: string): Promise<void> {
  await apiRequest(`/job-description/${id}`, { method: 'DELETE' });
}

export async function matchResumeToJob(data: {
  resumeId: string;
  jobDescriptionId: string;
}): Promise<JobMatch> {
  return apiRequest<JobMatch>('/job-description/match', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getJobMatch(matchId: string): Promise<JobMatch> {
  return apiRequest<JobMatch>(`/job-description/match/${matchId}`);
}
