import { z } from 'zod';

export const projectSchema = z.object({
  name: z.string(),
  description: z.string(),
  technologies: z.array(z.string()),
  highlights: z.array(z.string()).optional(),
});

export const experienceSchema = z.object({
  title: z.string(),
  company: z.string(),
  duration: z.string(),
  description: z.string(),
  achievements: z.array(z.string()).optional(),
});

export const educationSchema = z.object({
  degree: z.string(),
  institution: z.string(),
  year: z.string(),
  details: z.string().optional(),
});

export const resumeProfileSchema = z.object({
  fullName: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  skills: z.array(z.string()),
  programmingLanguages: z.array(z.string()),
  frameworks: z.array(z.string()),
  libraries: z.array(z.string()),
  databases: z.array(z.string()),
  cloud: z.array(z.string()),
  aiTechnologies: z.array(z.string()),
  projects: z.array(projectSchema),
  experience: z.array(experienceSchema),
  education: z.array(educationSchema),
  certifications: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  careerLevel: z.string(),
});

export const atsScoreSchema = z.object({
  overallAtsScore: z.number().min(0).max(100),
  keywordMatch: z.number().min(0).max(100),
  formattingScore: z.number().min(0).max(100),
  technicalSkillsScore: z.number().min(0).max(100),
  projectScore: z.number().min(0).max(100),
  improvementSuggestions: z.array(z.string()),
  missingKeywords: z.array(z.string()),
});

export const jobMatchSchema = z.object({
  skillMatchPercent: z.number().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  recommendedSkills: z.array(z.string()),
  interviewDifficulty: z.string(),
  expectedInterviewTopics: z.array(z.string()),
  likelyTechnicalQuestions: z.array(z.string()),
  companyExpectations: z.array(z.string()),
});

export type ResumeProfileResult = z.infer<typeof resumeProfileSchema>;
export type AtsScoreResult = z.infer<typeof atsScoreSchema>;
export type JobMatchResult = z.infer<typeof jobMatchSchema>;

export interface ResumeAnalysisResponse {
  id: string;
  resumeId: string;
  summary: string;
  careerLevel: string;
  skills: string[];
  strengths: string[];
  weaknesses: string[];
  profile: ResumeProfileResult;
  ats: AtsScoreResult;
  createdAt: Date;
}

export interface JobMatchResponse {
  id: string;
  resumeId: string;
  jobDescriptionId: string;
  match: JobMatchResult;
  createdAt: Date;
}
