import { apiRequest, getAccessToken } from './api';
import type { ResumeItem, ResumeDetail, ResumeAnalysis } from '@/types/profile';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function listResumes(): Promise<ResumeItem[]> {
  return apiRequest<ResumeItem[]>('/resume');
}

export async function getResume(id: string): Promise<ResumeDetail> {
  return apiRequest<ResumeDetail>(`/resume/${id}`);
}

export async function uploadResume(
  file: File,
  replace = false,
  onProgress?: (percent: number) => void
): Promise<ResumeItem> {
  if (onProgress) {
    return uploadWithProgress(file, replace, onProgress);
  }

  const formData = new FormData();
  formData.append('resume', file);
  const query = replace ? '?replace=true' : '';
  return apiRequest<ResumeItem>(`/resume/upload${query}`, {
    method: 'POST',
    body: formData,
  });
}

function uploadWithProgress(
  file: File,
  replace: boolean,
  onProgress: (percent: number) => void
): Promise<ResumeItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('resume', file);
    const query = replace ? '?replace=true' : '';

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data.data);
        } else {
          reject(new Error(data.message || 'Upload failed'));
        }
      } catch {
        reject(new Error('Upload failed'));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Upload failed')));

    xhr.open('POST', `${API_URL}/resume/upload${query}`);
    const token = getAccessToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }
    xhr.send(formData);
  });
}

export async function replaceResume(id: string, file: File): Promise<ResumeItem> {
  const formData = new FormData();
  formData.append('resume', file);
  return apiRequest<ResumeItem>(`/resume/${id}/replace`, {
    method: 'PUT',
    body: formData,
  });
}

export async function deleteResume(id: string): Promise<void> {
  await apiRequest(`/resume/${id}`, { method: 'DELETE' });
}

export async function analyzeResume(resumeId: string): Promise<ResumeAnalysis> {
  return apiRequest<ResumeAnalysis>('/resume/analyze', {
    method: 'POST',
    body: JSON.stringify({ resumeId }),
  });
}

export async function getLatestAnalysis(resumeId: string): Promise<ResumeAnalysis | null> {
  return apiRequest<ResumeAnalysis | null>(`/resume/${resumeId}/analysis`);
}

export async function getAnalysis(analysisId: string): Promise<ResumeAnalysis> {
  return apiRequest<ResumeAnalysis>(`/resume/analysis/${analysisId}`);
}

export async function getAnalysisHistory(resumeId: string): Promise<ResumeAnalysis[]> {
  return apiRequest<ResumeAnalysis[]>(`/resume/${resumeId}/analysis/history`);
}

export function getResumeDownloadUrl(id: string): string {
  return `${API_URL}/resume/${id}/download`;
}
