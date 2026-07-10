import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as jobDescriptionService from '@/services/job-description.service';

export function useJobDescriptions() {
  return useQuery({
    queryKey: ['job-descriptions'],
    queryFn: jobDescriptionService.listJobDescriptions,
  });
}

export function useJobDescription(id: string) {
  return useQuery({
    queryKey: ['job-description', id],
    queryFn: () => jobDescriptionService.getJobDescription(id),
    enabled: !!id,
  });
}

export function useCreateJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: jobDescriptionService.createJobDescription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-descriptions'] });
    },
  });
}

export function useUpdateJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<{ title: string; company: string; description: string }>;
    }) => jobDescriptionService.updateJobDescription(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['job-descriptions'] });
      queryClient.invalidateQueries({ queryKey: ['job-description', variables.id] });
    },
  });
}

export function useDeleteJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: jobDescriptionService.deleteJobDescription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-descriptions'] });
    },
  });
}

export function useJobMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: jobDescriptionService.matchResumeToJob,
    onSuccess: (data) => {
      queryClient.setQueryData(['job-match', data.id], data);
    },
  });
}

export function useJobMatchResult(matchId: string) {
  return useQuery({
    queryKey: ['job-match', matchId],
    queryFn: () => jobDescriptionService.getJobMatch(matchId),
    enabled: !!matchId,
  });
}
