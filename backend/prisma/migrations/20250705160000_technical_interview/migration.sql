-- Technical Interview Assessment module
ALTER TABLE "interviews" ADD COLUMN IF NOT EXISTS "jobDescriptionId" TEXT;
ALTER TABLE "interviews" ADD COLUMN IF NOT EXISTS "difficulty" TEXT;
ALTER TABLE "interviews" ADD COLUMN IF NOT EXISTS "interviewMode" TEXT NOT NULL DEFAULT 'LEGACY';
ALTER TABLE "interviews" ADD COLUMN IF NOT EXISTS "report" JSONB;
ALTER TABLE "interviews" ALTER COLUMN "jobDescription" SET DATA TYPE TEXT;
ALTER TABLE "interviews" ALTER COLUMN "feedback" SET DATA TYPE TEXT;

ALTER TABLE "interview_questions" ADD COLUMN IF NOT EXISTS "topic" TEXT;
ALTER TABLE "interview_questions" ADD COLUMN IF NOT EXISTS "questionType" TEXT;
ALTER TABLE "interview_questions" ADD COLUMN IF NOT EXISTS "expectedAnswer" TEXT;
ALTER TABLE "interview_questions" ADD COLUMN IF NOT EXISTS "hints" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "interview_questions" ADD COLUMN IF NOT EXISTS "evaluationCriteria" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "interview_questions" ALTER COLUMN "question" SET DATA TYPE TEXT;

ALTER TABLE "interview_answers" ADD COLUMN IF NOT EXISTS "aiScore" DOUBLE PRECISION;
ALTER TABLE "interview_answers" ADD COLUMN IF NOT EXISTS "strengths" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "interview_answers" ADD COLUMN IF NOT EXISTS "weaknesses" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "interview_answers" ADD COLUMN IF NOT EXISTS "improvements" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "interview_answers" ADD COLUMN IF NOT EXISTS "idealAnswerSummary" TEXT;
ALTER TABLE "interview_answers" ALTER COLUMN "answer" SET DATA TYPE TEXT;
ALTER TABLE "interview_answers" ALTER COLUMN "feedback" SET DATA TYPE TEXT;

CREATE INDEX IF NOT EXISTS "interviews_interviewMode_idx" ON "interviews"("interviewMode");

ALTER TABLE "interviews" ADD CONSTRAINT "interviews_jobDescriptionId_fkey"
  FOREIGN KEY ("jobDescriptionId") REFERENCES "job_descriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
