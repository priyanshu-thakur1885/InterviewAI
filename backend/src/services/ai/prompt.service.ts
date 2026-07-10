import {
  RESUME_PROFILE_TEMPLATE,
  ATS_SCORE_TEMPLATE,
  JOB_MATCH_TEMPLATE,
  INTERVIEW_QUESTIONS_TEMPLATE,
  ANSWER_EVALUATION_TEMPLATE,
  INTERVIEW_SUMMARY_TEMPLATE,
  CODING_QUESTIONS_TEMPLATE,
  CODE_EVALUATION_TEMPLATE,
  CODING_ASSESSMENT_SUMMARY_TEMPLATE,
  VOICE_FIRST_QUESTION_TEMPLATE,
  VOICE_ANSWER_PROCESSING_TEMPLATE,
  VOICE_INTERVIEW_SUMMARY_TEMPLATE,
} from './prompt-templates';
import type { TechnicalInterviewContext } from '../../types/interview.types';
import type { CodingAssessmentContext } from '../../types/coding.types';
import type { VoiceInterviewContext } from '../../types/voice.types';

export function buildResumeProfilePrompt(resumeText: string): {
  system: string;
  human: string;
} {
  return {
    system: RESUME_PROFILE_TEMPLATE,
    human: resumeText,
  };
}

export function buildAtsScorePrompt(resumeText: string): {
  system: string;
  human: string;
} {
  return {
    system: ATS_SCORE_TEMPLATE,
    human: resumeText,
  };
}

export function buildJobMatchPrompt(
  resumeText: string,
  jobTitle: string,
  company: string,
  jobDescription: string
): { system: string; human: string } {
  const human = [
    `Resume Text:\n${resumeText}`,
    `Job Title: ${jobTitle}`,
    `Company: ${company}`,
    `Job Description:\n${jobDescription}`,
  ].join('\n\n');

  return {
    system: JOB_MATCH_TEMPLATE,
    human,
  };
}

function buildContextBlock(ctx: TechnicalInterviewContext): string {
  const resumeExcerpt =
    ctx.resumeText.length > 6000
      ? `${ctx.resumeText.slice(0, 6000)}\n\n[Resume truncated for length]`
      : ctx.resumeText;

  return [
    `Career Level: ${ctx.careerLevel}`,
    `Job Title: ${ctx.jobTitle}`,
    `Company: ${ctx.company}`,
    `Skills: ${ctx.skills.join(', ')}`,
    `Programming Languages: ${ctx.programmingLanguages.join(', ')}`,
    `Frameworks: ${ctx.frameworks.join(', ')}`,
    `Projects: ${ctx.projects.map((p) => `${p.name} (${p.technologies.join(', ')})`).join('; ')}`,
    `Strengths: ${ctx.strengths.join(', ')}`,
    `Weaknesses: ${ctx.weaknesses.join(', ')}`,
    `ATS Weaknesses: ${ctx.atsWeaknesses.join(', ')}`,
    `Missing Keywords: ${ctx.missingKeywords.join(', ')}`,
    `Missing Skills: ${ctx.missingSkills.join(', ')}`,
    `Job Description:\n${ctx.jobDescription}`,
    `Resume Text:\n${resumeExcerpt}`,
  ].join('\n\n');
}

export function buildInterviewQuestionsPrompt(
  ctx: TechnicalInterviewContext,
  difficulty: string
): { system: string; human: string } {
  const system = INTERVIEW_QUESTIONS_TEMPLATE.replace('{difficultyFocus}', difficulty);
  return { system, human: buildContextBlock(ctx) };
}

export function buildAnswerEvaluationPrompt(
  question: string,
  topic: string,
  difficulty: string,
  expectedAnswer: string,
  evaluationCriteria: string[],
  candidateAnswer: string
): { system: string; human: string } {
  const human = [
    `Question: ${question}`,
    `Topic: ${topic}`,
    `Difficulty: ${difficulty}`,
    `Expected Answer Outline: ${expectedAnswer}`,
    `Evaluation Criteria: ${evaluationCriteria.join('; ')}`,
    `Candidate Answer: ${candidateAnswer}`,
  ].join('\n\n');
  return { system: ANSWER_EVALUATION_TEMPLATE, human };
}

export function buildInterviewSummaryPrompt(
  interviewData: string
): { system: string; human: string } {
  return { system: INTERVIEW_SUMMARY_TEMPLATE, human: interviewData };
}

function buildCodingContextBlock(ctx: CodingAssessmentContext): string {
  const resumeExcerpt =
    ctx.resumeText.length > 6000
      ? `${ctx.resumeText.slice(0, 6000)}\n\n[Resume truncated for length]`
      : ctx.resumeText;

  return [
    `Career Level: ${ctx.careerLevel}`,
    `Job Title: ${ctx.jobTitle}`,
    `Company: ${ctx.company}`,
    `Skills: ${ctx.skills.join(', ')}`,
    `Programming Languages: ${ctx.programmingLanguages.join(', ')}`,
    `Frameworks: ${ctx.frameworks.join(', ')}`,
    `Projects: ${ctx.projects.map((p) => `${p.name} (${p.technologies.join(', ')})`).join('; ')}`,
    `Strengths: ${ctx.strengths.join(', ')}`,
    `Weaknesses: ${ctx.weaknesses.join(', ')}`,
    `ATS Weaknesses: ${ctx.atsWeaknesses.join(', ')}`,
    `Missing Keywords: ${ctx.missingKeywords.join(', ')}`,
    `Missing Skills: ${ctx.missingSkills.join(', ')}`,
    `Job Description:\n${ctx.jobDescription}`,
    `Resume Text:\n${resumeExcerpt}`,
  ].join('\n\n');
}

function getCodingDifficultyDistribution(difficulty: string): string {
  switch (difficulty) {
    case 'Easy':
      return '5 Easy questions';
    case 'Medium':
      return '5 Medium questions';
    case 'Hard':
      return '5 Hard questions';
    default:
      return '2 Easy, 2 Medium, and 1 Hard question';
  }
}

export function buildCodingQuestionsPrompt(
  ctx: CodingAssessmentContext,
  difficulty: string
): { system: string; human: string } {
  const system = CODING_QUESTIONS_TEMPLATE.replace(
    '{difficultyDistribution}',
    getCodingDifficultyDistribution(difficulty)
  );
  return { system, human: buildCodingContextBlock(ctx) };
}

export function buildCodeEvaluationPrompt(
  question: {
    title: string;
    description: string;
    inputFormat: string | null;
    outputFormat: string | null;
    constraints: string[];
    examples: Array<{ input: string; output: string }>;
    visibleTestCases: Array<{ input: string; expectedOutput: string }>;
    hiddenTestCases: Array<{ input: string; expectedOutput: string }>;
    expectedTimeComplexity: string;
    expectedSpaceComplexity: string;
  },
  language: string,
  code: string,
  explanation: string | null
): { system: string; human: string } {
  const human = [
    `Title: ${question.title}`,
    `Problem:\n${question.description}`,
    `Input Format: ${question.inputFormat ?? 'N/A'}`,
    `Output Format: ${question.outputFormat ?? 'N/A'}`,
    `Constraints: ${question.constraints.join('; ')}`,
    `Expected Time Complexity: ${question.expectedTimeComplexity}`,
    `Expected Space Complexity: ${question.expectedSpaceComplexity}`,
    `Examples:\n${question.examples.map((e, i) => `${i + 1}. Input: ${e.input}\n   Output: ${e.output}`).join('\n')}`,
    `Visible Test Cases:\n${question.visibleTestCases.map((t, i) => `${i + 1}. Input: ${t.input}\n   Expected: ${t.expectedOutput}`).join('\n')}`,
    `Hidden Test Cases:\n${question.hiddenTestCases.map((t, i) => `${i + 1}. Input: ${t.input}\n   Expected: ${t.expectedOutput}`).join('\n')}`,
    `Language: ${language}`,
    `Submitted Code:\n${code}`,
    explanation ? `Candidate Explanation: ${explanation}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return { system: CODE_EVALUATION_TEMPLATE, human };
}

export function buildCodingAssessmentSummaryPrompt(
  assessmentData: string
): { system: string; human: string } {
  return { system: CODING_ASSESSMENT_SUMMARY_TEMPLATE, human: assessmentData };
}

function buildVoiceContextBlock(ctx: VoiceInterviewContext): string {
  const resumeExcerpt =
    ctx.resumeText.length > 5000
      ? `${ctx.resumeText.slice(0, 5000)}\n\n[Resume truncated]`
      : ctx.resumeText;

  return [
    `Interview Type: ${ctx.interviewType}`,
    `Difficulty: ${ctx.difficulty}`,
    `Career Level: ${ctx.careerLevel}`,
    `Job Title: ${ctx.jobTitle}`,
    `Company: ${ctx.company}`,
    `Skills: ${ctx.skills.join(', ')}`,
    `Programming Languages: ${ctx.programmingLanguages.join(', ')}`,
    `Frameworks: ${ctx.frameworks.join(', ')}`,
    `Projects: ${ctx.projects.map((p) => p.name).join(', ')}`,
    `Missing Skills: ${ctx.missingSkills.join(', ')}`,
    `ATS Weaknesses: ${ctx.atsWeaknesses.join(', ')}`,
    `Job Description:\n${ctx.jobDescription}`,
    `Resume:\n${resumeExcerpt}`,
  ].join('\n\n');
}

export function buildVoiceFirstQuestionPrompt(
  ctx: VoiceInterviewContext
): { system: string; human: string } {
  const system = VOICE_FIRST_QUESTION_TEMPLATE.replace('{interviewType}', ctx.interviewType).replace(
    '{difficultyFocus}',
    ctx.difficulty
  );
  return { system, human: buildVoiceContextBlock(ctx) };
}

export function buildVoiceAnswerProcessingPrompt(
  ctx: VoiceInterviewContext,
  question: string,
  topic: string,
  difficulty: string,
  transcript: string,
  conversationHistory: string,
  answeredCount: number,
  maxQuestions: number
): { system: string; human: string } {
  const system = VOICE_ANSWER_PROCESSING_TEMPLATE.replace(
    '{answeredCount}',
    String(answeredCount)
  ).replace('{maxQuestions}', String(maxQuestions));

  const human = [
    buildVoiceContextBlock(ctx),
    `Current Question: ${question}`,
    `Topic: ${topic}`,
    `Difficulty: ${difficulty}`,
    `Candidate Spoken Answer (transcript): ${transcript}`,
    `Conversation History:\n${conversationHistory}`,
  ].join('\n\n');

  return { system, human };
}

export function buildVoiceInterviewSummaryPrompt(
  interviewData: string
): { system: string; human: string } {
  return { system: VOICE_INTERVIEW_SUMMARY_TEMPLATE, human: interviewData };
}
