import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as codingService from '@/services/coding-assessment.service';

export function useCodingHistory() {
  return useQuery({
    queryKey: ['coding-history'],
    queryFn: codingService.getCodingHistory,
  });
}

export function useCodingAssessment(id: string) {
  return useQuery({
    queryKey: ['coding-assessment', id],
    queryFn: () => codingService.getCodingAssessment(id),
    enabled: !!id,
  });
}

export function useGenerateCodingAssessment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: codingService.generateCodingAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coding-history'] });
    },
  });
}

export function useSubmitCodingSolution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: codingService.submitCodingSolution,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['coding-assessment', variables.assessmentId],
      });
      queryClient.invalidateQueries({ queryKey: ['coding-history'] });
    },
  });
}
