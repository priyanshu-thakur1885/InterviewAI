import { z } from 'zod';

export const analyzeResumeSchema = z.object({
  resumeId: z.string().uuid('Invalid resume ID'),
});

export const resumeIdParamSchema = z.object({
  id: z.string().uuid('Invalid resume ID'),
});

export const uploadResumeQuerySchema = z.object({
  replace: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export type AnalyzeResumeInput = z.infer<typeof analyzeResumeSchema>;
