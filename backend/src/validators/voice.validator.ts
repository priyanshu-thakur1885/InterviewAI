import { z } from 'zod';
import { VOICE_INTERVIEW_TYPES } from '../types/voice.types';

export const startVoiceInterviewSchema = z.object({
  resumeId: z.string().uuid('Invalid resume ID'),
  jobDescriptionId: z.string().uuid('Invalid job description ID'),
  interviewType: z.enum(VOICE_INTERVIEW_TYPES),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Mixed']),
});

export const submitVoiceAnswerSchema = z.object({
  voiceInterviewId: z.string().uuid('Invalid voice interview ID'),
  questionId: z.string().uuid('Invalid question ID'),
  transcript: z.string().min(1, 'Transcript is required').max(20000),
  durationSeconds: z.number().int().min(0).optional(),
});

export const endVoiceInterviewSchema = z.object({
  voiceInterviewId: z.string().uuid('Invalid voice interview ID'),
});

export type StartVoiceInterviewInput = z.infer<typeof startVoiceInterviewSchema>;
export type SubmitVoiceAnswerInput = z.infer<typeof submitVoiceAnswerSchema>;
export type EndVoiceInterviewInput = z.infer<typeof endVoiceInterviewSchema>;
