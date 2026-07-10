-- CreateTable
CREATE TABLE "coding_assessments" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "resumeId" TEXT,
    "jobDescriptionId" TEXT,
    "difficulty" TEXT,
    "status" TEXT NOT NULL DEFAULT 'IN_PROGRESS',
    "overallScore" DOUBLE PRECISION,
    "report" JSONB,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coding_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coding_questions" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "inputFormat" TEXT,
    "outputFormat" TEXT,
    "difficulty" TEXT,
    "topic" TEXT,
    "constraints" JSONB NOT NULL DEFAULT '[]',
    "examples" JSONB NOT NULL DEFAULT '[]',
    "visibleTestCases" JSONB NOT NULL DEFAULT '[]',
    "hiddenTestCases" JSONB NOT NULL DEFAULT '[]',
    "starterCode" JSONB NOT NULL DEFAULT '{}',
    "expectedComplexity" JSONB,
    "hints" JSONB NOT NULL DEFAULT '[]',
    "orderIndex" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coding_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coding_submissions" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "explanation" TEXT,
    "aiScore" DOUBLE PRECISION,
    "correctness" DOUBLE PRECISION,
    "timeComplexityScore" DOUBLE PRECISION,
    "spaceComplexityScore" DOUBLE PRECISION,
    "cleanCodeScore" DOUBLE PRECISION,
    "optimizationScore" DOUBLE PRECISION,
    "feedback" TEXT,
    "strengths" JSONB NOT NULL DEFAULT '[]',
    "weaknesses" JSONB NOT NULL DEFAULT '[]',
    "improvements" JSONB NOT NULL DEFAULT '[]',
    "testCaseResults" JSONB,
    "complexityAnalysis" TEXT,
    "alternativeApproach" TEXT,
    "industryBestPractice" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coding_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "coding_assessments_userId_idx" ON "coding_assessments"("userId");
CREATE INDEX "coding_assessments_status_idx" ON "coding_assessments"("status");
CREATE INDEX "coding_questions_assessmentId_idx" ON "coding_questions"("assessmentId");
CREATE INDEX "coding_submissions_assessmentId_idx" ON "coding_submissions"("assessmentId");
CREATE INDEX "coding_submissions_questionId_idx" ON "coding_submissions"("questionId");

-- AddForeignKey
ALTER TABLE "coding_assessments" ADD CONSTRAINT "coding_assessments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "coding_assessments" ADD CONSTRAINT "coding_assessments_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "coding_assessments" ADD CONSTRAINT "coding_assessments_jobDescriptionId_fkey" FOREIGN KEY ("jobDescriptionId") REFERENCES "job_descriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "coding_questions" ADD CONSTRAINT "coding_questions_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "coding_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "coding_submissions" ADD CONSTRAINT "coding_submissions_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "coding_assessments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "coding_submissions" ADD CONSTRAINT "coding_submissions_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "coding_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
