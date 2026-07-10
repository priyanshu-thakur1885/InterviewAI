import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as resumeService from '@/services/resume.service';

export function useResumes() {
  return useQuery({
    queryKey: ['resumes'],
    queryFn: resumeService.listResumes,
  });
}

export function useResume(id: string) {
  return useQuery({
    queryKey: ['resume', id],
    queryFn: () => resumeService.getResume(id),
    enabled: !!id,
  });
}

export function useResumeUpload() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      file,
      replace,
      onProgress,
    }: {
      file: File;
      replace?: boolean;
      onProgress?: (percent: number) => void;
    }) => resumeService.uploadResume(file, replace, onProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useResumeDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resumeService.deleteResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useResumeReplace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      resumeService.replaceResume(id, file),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['resume', variables.id] });
    },
  });
}

export function useResumeAnalysis(resumeId: string) {
  return useQuery({
    queryKey: ['resume-analysis', resumeId],
    queryFn: () => resumeService.getLatestAnalysis(resumeId),
    enabled: !!resumeId,
  });
}

export function useAnalyzeResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resumeService.analyzeResume,
    onSuccess: (data) => {
      queryClient.setQueryData(['resume-analysis', data.resumeId], data);
      queryClient.invalidateQueries({ queryKey: ['resume', data.resumeId] });
      queryClient.setQueryData(['resume-analysis-result', data.id], data);
    },
  });
}

export function useAnalysisResult(analysisId: string) {
  return useQuery({
    queryKey: ['resume-analysis-result', analysisId],
    queryFn: () => resumeService.getAnalysis(analysisId),
    enabled: !!analysisId,
  });
}
