import { z } from 'zod';

export const generateInterviewSchema = z.object({
  resumeId: z.string().uuid('Invalid resume ID'),
  jobDescriptionId: z.string().uuid('Invalid job description ID'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Mixed']),
});

export const submitInterviewAnswerSchema = z.object({
  interviewId: z.string().uuid('Invalid interview ID'),
  questionId: z.string().uuid('Invalid question ID'),
  answer: z.string().min(1, 'Answer is required').max(20000),
});

export type GenerateInterviewInput = z.infer<typeof generateInterviewSchema>;
export type SubmitInterviewAnswerInput = z.infer<typeof submitInterviewAnswerSchema>;
