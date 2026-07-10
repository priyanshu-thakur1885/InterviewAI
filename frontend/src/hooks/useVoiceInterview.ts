import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as voiceService from '@/services/voice-interview.service';

export function useVoiceHistory() {
  return useQuery({
    queryKey: ['voice-history'],
    queryFn: voiceService.getVoiceHistory,
  });
}

export function useVoiceInterview(id: string) {
  return useQuery({
    queryKey: ['voice-interview', id],
    queryFn: () => voiceService.getVoiceInterview(id),
    enabled: !!id,
  });
}

export function useStartVoiceInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: voiceService.startVoiceInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voice-history'] });
    },
  });
}

export function useSubmitVoiceAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: voiceService.submitVoiceAnswer,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['voice-interview', variables.voiceInterviewId],
      });
      queryClient.invalidateQueries({ queryKey: ['voice-history'] });
    },
  });
}

export function useEndVoiceInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: voiceService.endVoiceInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['voice-history'] });
    },
  });
}
