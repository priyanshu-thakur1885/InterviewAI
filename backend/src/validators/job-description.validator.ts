import { z } from 'zod';

export const createJobDescriptionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  company: z.string().min(1, 'Company is required').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

export const updateJobDescriptionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  company: z.string().min(1).max(200).optional(),
  description: z.string().min(10).optional(),
});

export const jobMatchSchema = z.object({
  resumeId: z.string().uuid('Invalid resume ID'),
  jobDescriptionId: z.string().uuid('Invalid job description ID'),
});

export const jobDescriptionIdParamSchema = z.object({
  id: z.string().uuid('Invalid job description ID'),
});

export type CreateJobDescriptionInput = z.infer<typeof createJobDescriptionSchema>;
export type UpdateJobDescriptionInput = z.infer<typeof updateJobDescriptionSchema>;
export type JobMatchInput = z.infer<typeof jobMatchSchema>;
