export interface ResumeItem {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  isActive: boolean;
  hasParsedContent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeDetail extends ResumeItem {
  parsedContent: string | null;
  analysisCount: number;
}

export interface ProjectItem {
  name: string;
  description: string;
  technologies: string[];
  highlights?: string[];
}

export interface ExperienceItem {
  title: string;
  company: string;
  duration: string;
  description: string;
  achievements?: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string;
  details?: string;
}

export interface ResumeProfile {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  skills: string[];
  programmingLanguages: string[];
  frameworks: string[];
  libraries: string[];
  databases: string[];
  cloud: string[];
  aiTechnologies: string[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: string[];
  strengths: string[];
  weaknesses: string[];
  careerLevel: string;
}

export interface AtsScore {
  overallAtsScore: number;
  keywordMatch: number;
  formattingScore: number;
  technicalSkillsScore: number;
  projectScore: number;
  improvementSuggestions: string[];
  missingKeywords: string[];
}

export interface ResumeAnalysis {
  id: string;
  resumeId: string;
  summary: string;
  careerLevel: string;
  skills: string[];
  strengths: string[];
  weaknesses: string[];
  profile: ResumeProfile;
  ats: AtsScore;
  createdAt: string;
}

export interface JobDescriptionItem {
  id: string;
  title: string;
  company: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobMatchResult {
  skillMatchPercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendedSkills: string[];
  interviewDifficulty: string;
  expectedInterviewTopics: string[];
  likelyTechnicalQuestions: string[];
  companyExpectations: string[];
}

export interface JobMatch {
  id: string;
  resumeId: string;
  jobDescriptionId: string;
  match: JobMatchResult;
  createdAt: string;
}
