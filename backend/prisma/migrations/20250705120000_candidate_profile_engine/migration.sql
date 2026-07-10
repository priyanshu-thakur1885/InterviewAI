-- AlterTable: Add isActive to resumes
ALTER TABLE "resumes" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "resumes" ALTER COLUMN "parsedContent" SET DATA TYPE TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "resumes_userId_isActive_idx" ON "resumes"("userId", "isActive");

-- CreateTable
CREATE TABLE IF NOT EXISTS "resume_analyses" (
    "id" TEXT NOT NULL,
    "resumeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "skills" JSONB NOT NULL DEFAULT '[]',
    "programmingLanguages" JSONB NOT NULL DEFAULT '[]',
    "frameworks" JSONB NOT NULL DEFAULT '[]',
    "libraries" JSONB NOT NULL DEFAULT '[]',
    "databases" JSONB NOT NULL DEFAULT '[]',
    "cloud" JSONB NOT NULL DEFAULT '[]',
    "aiTechnologies" JSONB NOT NULL DEFAULT '[]',
    "projects" JSONB NOT NULL DEFAULT '[]',
    "experience" JSONB NOT NULL DEFAULT '[]',
    "education" JSONB NOT NULL DEFAULT '[]',
    "certifications" JSONB NOT NULL DEFAULT '[]',
    "strengths" JSONB NOT NULL DEFAULT '[]',
    "weaknesses" JSONB NOT NULL DEFAULT '[]',
    "careerLevel" TEXT,
    "overallAtsScore" DOUBLE PRECISION,
    "keywordMatch" DOUBLE PRECISION,
    "formattingScore" DOUBLE PRECISION,
    "technicalSkillsScore" DOUBLE PRECISION,
    "projectScore" DOUBLE PRECISION,
    "improvementSuggestions" JSONB NOT NULL DEFAULT '[]',
    "missingKeywords" JSONB NOT NULL DEFAULT '[]',
    "rawAiResponse" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resume_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "job_descriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "job_descriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "job_matches" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "resumeId" TEXT NOT NULL,
    "jobDescriptionId" TEXT NOT NULL,
    "resumeAnalysisId" TEXT,
    "skillMatchPercent" DOUBLE PRECISION,
    "matchedSkills" JSONB NOT NULL DEFAULT '[]',
    "missingSkills" JSONB NOT NULL DEFAULT '[]',
    "recommendedSkills" JSONB NOT NULL DEFAULT '[]',
    "interviewDifficulty" TEXT,
    "expectedInterviewTopics" JSONB NOT NULL DEFAULT '[]',
    "likelyTechnicalQuestions" JSONB NOT NULL DEFAULT '[]',
    "companyExpectations" JSONB NOT NULL DEFAULT '[]',
    "rawAiResponse" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_matches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "resume_analyses_resumeId_idx" ON "resume_analyses"("resumeId");
CREATE INDEX IF NOT EXISTS "resume_analyses_userId_idx" ON "resume_analyses"("userId");
CREATE INDEX IF NOT EXISTS "job_descriptions_userId_idx" ON "job_descriptions"("userId");
CREATE INDEX IF NOT EXISTS "job_matches_userId_idx" ON "job_matches"("userId");
CREATE INDEX IF NOT EXISTS "job_matches_resumeId_idx" ON "job_matches"("resumeId");
CREATE INDEX IF NOT EXISTS "job_matches_jobDescriptionId_idx" ON "job_matches"("jobDescriptionId");

-- AddForeignKey
ALTER TABLE "resume_analyses" ADD CONSTRAINT "resume_analyses_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "resume_analyses" ADD CONSTRAINT "resume_analyses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_descriptions" ADD CONSTRAINT "job_descriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_jobDescriptionId_fkey" FOREIGN KEY ("jobDescriptionId") REFERENCES "job_descriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_resumeAnalysisId_fkey" FOREIGN KEY ("resumeAnalysisId") REFERENCES "resume_analyses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
