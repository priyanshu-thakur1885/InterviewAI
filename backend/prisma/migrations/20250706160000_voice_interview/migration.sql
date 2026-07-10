-- CreateTable
CREATE TABLE "voice_interviews" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "resumeId" TEXT,
    "jobDescriptionId" TEXT,
    "interviewType" TEXT,
    "difficulty" TEXT,
    "status" TEXT NOT NULL DEFAULT 'WAITING',
    "sessionStatus" TEXT NOT NULL DEFAULT 'WAITING',
    "overallScore" DOUBLE PRECISION,
    "technicalScore" DOUBLE PRECISION,
    "communicationScore" DOUBLE PRECISION,
    "confidenceScore" DOUBLE PRECISION,
    "problemSolvingScore" DOUBLE PRECISION,
    "transcript" JSONB NOT NULL DEFAULT '[]',
    "report" JSONB,
    "durationSeconds" INTEGER,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voice_interviews_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "voice_questions" (
    "id" TEXT NOT NULL,
    "voiceInterviewId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "spokenText" TEXT,
    "topic" TEXT,
    "difficulty" TEXT,
    "questionType" TEXT NOT NULL DEFAULT 'initial',
    "isFollowUp" BOOLEAN NOT NULL DEFAULT false,
    "orderIndex" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voice_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "voice_answers" (
    "id" TEXT NOT NULL,
    "voiceInterviewId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "transcript" TEXT NOT NULL,
    "durationSeconds" INTEGER,
    "wordCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voice_answers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "voice_feedbacks" (
    "id" TEXT NOT NULL,
    "voiceInterviewId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answerId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "technicalAccuracy" DOUBLE PRECISION,
    "communicationScore" DOUBLE PRECISION,
    "confidenceScore" DOUBLE PRECISION,
    "problemSolvingScore" DOUBLE PRECISION,
    "completenessScore" DOUBLE PRECISION,
    "bestPracticesScore" DOUBLE PRECISION,
    "strengths" JSONB NOT NULL DEFAULT '[]',
    "weaknesses" JSONB NOT NULL DEFAULT '[]',
    "improvements" JSONB NOT NULL DEFAULT '[]',
    "idealAnswerSummary" TEXT,
    "feedback" TEXT,
    "nextAction" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voice_feedbacks_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voice_feedbacks_answerId_key" ON "voice_feedbacks"("answerId");
CREATE INDEX "voice_interviews_userId_idx" ON "voice_interviews"("userId");
CREATE INDEX "voice_interviews_status_idx" ON "voice_interviews"("status");
CREATE INDEX "voice_questions_voiceInterviewId_idx" ON "voice_questions"("voiceInterviewId");
CREATE INDEX "voice_answers_voiceInterviewId_idx" ON "voice_answers"("voiceInterviewId");
CREATE INDEX "voice_answers_questionId_idx" ON "voice_answers"("questionId");
CREATE INDEX "voice_feedbacks_voiceInterviewId_idx" ON "voice_feedbacks"("voiceInterviewId");
CREATE INDEX "voice_feedbacks_questionId_idx" ON "voice_feedbacks"("questionId");

ALTER TABLE "voice_interviews" ADD CONSTRAINT "voice_interviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_interviews" ADD CONSTRAINT "voice_interviews_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "voice_interviews" ADD CONSTRAINT "voice_interviews_jobDescriptionId_fkey" FOREIGN KEY ("jobDescriptionId") REFERENCES "job_descriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "voice_questions" ADD CONSTRAINT "voice_questions_voiceInterviewId_fkey" FOREIGN KEY ("voiceInterviewId") REFERENCES "voice_interviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_answers" ADD CONSTRAINT "voice_answers_voiceInterviewId_fkey" FOREIGN KEY ("voiceInterviewId") REFERENCES "voice_interviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_answers" ADD CONSTRAINT "voice_answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "voice_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_feedbacks" ADD CONSTRAINT "voice_feedbacks_voiceInterviewId_fkey" FOREIGN KEY ("voiceInterviewId") REFERENCES "voice_interviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_feedbacks" ADD CONSTRAINT "voice_feedbacks_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "voice_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "voice_feedbacks" ADD CONSTRAINT "voice_feedbacks_answerId_fkey" FOREIGN KEY ("answerId") REFERENCES "voice_answers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
