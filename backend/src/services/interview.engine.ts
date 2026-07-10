import { prisma } from '../config/database';
import { InterviewQuestionInput, AnswerEvaluation } from '../types';

const TECH_KEYWORDS = [
  'javascript', 'typescript', 'react', 'node', 'python', 'java', 'sql',
  'aws', 'docker', 'kubernetes', 'api', 'database', 'frontend', 'backend',
  'fullstack', 'devops', 'machine learning', 'data', 'cloud', 'microservices',
];

const BEHAVIORAL_TEMPLATES = [
  'Tell me about a challenging project you worked on and how you handled it.',
  'Describe a time when you had to learn a new technology quickly.',
  'How do you handle disagreements with team members on technical decisions?',
  'Tell me about a time you improved a process or system significantly.',
  'Describe your approach to debugging a complex production issue.',
];

function extractKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  return TECH_KEYWORDS.filter((kw) => lower.includes(kw));
}

function generateTechnicalQuestions(keywords: string[], jobTitle: string): InterviewQuestionInput[] {
  const questions: InterviewQuestionInput[] = [];
  const title = jobTitle || 'Software Engineer';

  if (keywords.includes('react') || keywords.includes('frontend')) {
    questions.push({
      question: `Explain how you would optimize performance in a large ${title} React application.`,
      category: 'Technical',
      difficulty: 'Medium',
      orderIndex: questions.length,
    });
  }

  if (keywords.includes('node') || keywords.includes('backend') || keywords.includes('api')) {
    questions.push({
      question: 'How would you design a RESTful API for a high-traffic application? Discuss authentication, rate limiting, and error handling.',
      category: 'Technical',
      difficulty: 'Hard',
      orderIndex: questions.length,
    });
  }

  if (keywords.includes('database') || keywords.includes('sql')) {
    questions.push({
      question: 'Describe how you would optimize a slow database query. What tools and techniques would you use?',
      category: 'Technical',
      difficulty: 'Medium',
      orderIndex: questions.length,
    });
  }

  if (keywords.includes('aws') || keywords.includes('cloud') || keywords.includes('docker')) {
    questions.push({
      question: 'Walk me through how you would deploy and monitor a production application on cloud infrastructure.',
      category: 'Technical',
      difficulty: 'Hard',
      orderIndex: questions.length,
    });
  }

  if (questions.length === 0) {
    questions.push({
      question: `What are the key technical skills required for a ${title} role, and how have you demonstrated them?`,
      category: 'Technical',
      difficulty: 'Medium',
      orderIndex: 0,
    });
  }

  return questions;
}

export function generateInterviewQuestions(
  jobTitle: string,
  jobDescription: string,
  resumeContent: string | null
): InterviewQuestionInput[] {
  const combinedText = `${jobTitle} ${jobDescription} ${resumeContent ?? ''}`;
  const keywords = extractKeywords(combinedText);

  const technical = generateTechnicalQuestions(keywords, jobTitle);

  const behavioral: InterviewQuestionInput[] = BEHAVIORAL_TEMPLATES.slice(0, 3).map(
    (q, i) => ({
      question: q,
      category: 'Behavioral',
      difficulty: 'Medium',
      orderIndex: technical.length + i,
    })
  );

  const roleSpecific: InterviewQuestionInput = {
    question: `Based on the job description for "${jobTitle}", what specific experience do you have that makes you a strong candidate?`,
    category: 'Role Fit',
    difficulty: 'Easy',
    orderIndex: technical.length + behavioral.length,
  };

  return [...technical, ...behavioral, roleSpecific].map((q, i) => ({
    ...q,
    orderIndex: i,
  }));
}

export function evaluateAnswer(
  question: string,
  answer: string,
  category: string | null
): AnswerEvaluation {
  const wordCount = answer.trim().split(/\s+/).length;
  const hasExamples = /for example|for instance|specifically|when i|in my experience/i.test(answer);
  const hasStructure = /first|second|finally|step|approach|because|therefore/i.test(answer);
  const hasTechnicalTerms = TECH_KEYWORDS.some((kw) => answer.toLowerCase().includes(kw));

  let score = 0;
  const feedbackParts: string[] = [];

  if (wordCount < 20) {
    score += 15;
    feedbackParts.push('Your answer is too brief. Expand with specific examples and details.');
  } else if (wordCount < 50) {
    score += 40;
    feedbackParts.push('Good start, but try to provide more depth and concrete examples.');
  } else if (wordCount < 150) {
    score += 70;
    feedbackParts.push('Solid answer length with reasonable detail.');
  } else {
    score += 85;
    feedbackParts.push('Comprehensive answer with good depth.');
  }

  if (hasExamples) {
    score += 10;
    feedbackParts.push('Great use of specific examples.');
  } else {
    feedbackParts.push('Include specific examples from your experience using the STAR method.');
  }

  if (hasStructure) {
    score += 5;
    feedbackParts.push('Well-structured response.');
  }

  if (category === 'Technical' && hasTechnicalTerms) {
    score += 5;
    feedbackParts.push('Good use of relevant technical terminology.');
  } else if (category === 'Technical' && !hasTechnicalTerms) {
    feedbackParts.push('Consider incorporating more technical terms relevant to the question.');
  }

  score = Math.min(Math.max(score, 0), 100);

  return {
    score,
    feedback: feedbackParts.join(' '),
  };
}

export async function updateUserAnalytics(userId: string): Promise<void> {
  const interviews = await prisma.interview.findMany({
    where: { userId, status: 'COMPLETED' },
    select: { overallScore: true, completedAt: true },
  });

  const allInterviews = await prisma.interview.count({ where: { userId } });
  const completedInterviews = interviews.length;
  const scores = interviews
    .map((i) => i.overallScore)
    .filter((s): s is number => s !== null);
  const averageScore =
    scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;

  const answersCount = await prisma.interviewAnswer.count({
    where: { interview: { userId } },
  });

  const lastInterview = interviews.sort(
    (a, b) => (b.completedAt?.getTime() ?? 0) - (a.completedAt?.getTime() ?? 0)
  )[0];

  await prisma.analytics.upsert({
    where: { userId },
    create: {
      userId,
      totalInterviews: allInterviews,
      completedInterviews,
      averageScore,
      totalQuestionsAnswered: answersCount,
      lastInterviewAt: lastInterview?.completedAt ?? null,
    },
    update: {
      totalInterviews: allInterviews,
      completedInterviews,
      averageScore,
      totalQuestionsAnswered: answersCount,
      lastInterviewAt: lastInterview?.completedAt ?? null,
    },
  });
}

export function generateOverallFeedback(
  averageScore: number,
  answers: Array<{ question: string; score: number; feedback: string }>
): string {
  const strengths: string[] = [];
  const improvements: string[] = [];

  answers.forEach((a) => {
    if (a.score >= 80) {
      strengths.push(`Strong response on: "${a.question.substring(0, 60)}..."`);
    } else if (a.score < 60) {
      improvements.push(`Needs improvement: "${a.question.substring(0, 60)}..."`);
    }
  });

  let summary = '';
  if (averageScore >= 80) {
    summary = 'Excellent interview performance! You demonstrated strong communication and technical knowledge.';
  } else if (averageScore >= 60) {
    summary = 'Good interview performance with room for improvement. Focus on providing more specific examples.';
  } else {
    summary = 'This interview highlights areas for growth. Practice structuring answers using the STAR method.';
  }

  const parts = [summary];
  if (strengths.length > 0) {
    parts.push(`Strengths: ${strengths.slice(0, 2).join('; ')}.`);
  }
  if (improvements.length > 0) {
    parts.push(`Areas to improve: ${improvements.slice(0, 2).join('; ')}.`);
  }

  return parts.join(' ');
}
