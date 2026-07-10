import { z } from 'zod';
import { CODING_LANGUAGES } from '../types/coding.types';

export const generateCodingAssessmentSchema = z.object({
  resumeId: z.string().uuid('Invalid resume ID'),
  jobDescriptionId: z.string().uuid('Invalid job description ID'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Mixed']),
});

export const submitCodingSolutionSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  questionId: z.string().uuid('Invalid question ID'),
  language: z.enum(CODING_LANGUAGES),
  code: z.string().min(1, 'Code is required').max(50000),
  explanation: z.string().max(5000).optional(),
});

export type GenerateCodingAssessmentInput = z.infer<typeof generateCodingAssessmentSchema>;
export type SubmitCodingSolutionInput = z.infer<typeof submitCodingSolutionSchema>;
