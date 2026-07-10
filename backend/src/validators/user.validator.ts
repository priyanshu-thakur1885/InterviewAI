import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
});

export const createInterviewSchema = z.object({
  jobTitle: z.string().min(1, 'Job title is required').max(200),
  jobDescription: z.string().min(10, 'Job description must be at least 10 characters'),
  resumeId: z.string().uuid().optional(),
});

export const submitAnswerSchema = z.object({
  questionId: z.string().uuid(),
  answer: z.string().min(1, 'Answer is required').max(10000),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
