import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as interviewService from '@/services/technical-interview.service';

export function useInterviewHistory() {
  return useQuery({
    queryKey: ['interview-history'],
    queryFn: interviewService.getInterviewHistory,
  });
}

export function useTechnicalInterview(id: string) {
  return useQuery({
    queryKey: ['technical-interview', id],
    queryFn: () => interviewService.getTechnicalInterview(id),
    enabled: !!id,
    refetchInterval: (query) =>
      query.state.data?.status === 'IN_PROGRESS' ? false : false,
  });
}

export function useGenerateInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: interviewService.generateInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useSubmitInterviewAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: interviewService.submitInterviewAnswer,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['technical-interview', variables.interviewId],
      });
      queryClient.invalidateQueries({ queryKey: ['interview-history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
