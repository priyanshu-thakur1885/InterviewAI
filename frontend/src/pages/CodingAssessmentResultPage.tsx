import { Link, useParams } from 'react-router-dom';
import { useCodingAssessment } from '@/hooks/useCodingAssessment';
import { formatDate } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, Code2, Trophy } from 'lucide-react';

function formatDuration(ms: number | null): string {
  if (!ms) return 'N/A';
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

export function CodingAssessmentResultPage() {
  const { id } = useParams<{ id: string }>();
  const { data: assessment, isLoading } = useCodingAssessment(id!);

  if (isLoading || !assessment) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const report = assessment.report;
  const timeTaken =
    assessment.startedAt && assessment.completedAt
      ? new Date(assessment.completedAt).getTime() -
        new Date(assessment.startedAt).getTime()
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Coding Assessment Results</h1>
          <p className="text-gray-500">
            {assessment.jobDescription?.title} · {formatDate(assessment.createdAt)} ·{' '}
            {formatDuration(timeTaken)}
          </p>
        </div>
      </div>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Trophy className="h-6 w-6" />
            Overall Coding Score
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-700">
              {report?.overallScore?.toFixed(1) ?? assessment.overallScore?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-sm text-blue-600">Overall Score</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-700">
              {report?.averageScore?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-sm text-blue-600">Average Score</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-700">{assessment.difficulty}</p>
            <p className="text-sm text-blue-600">Difficulty</p>
          </div>
        </CardContent>
      </Card>

      {report && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Strong Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {report.strongTopics.map((t) => (
                    <li key={t} className="text-green-700">
                      • {t}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Weak Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {report.weakTopics.map((t) => (
                    <li key={t} className="text-red-700">
                      • {t}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Question-wise Scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.questionScores.map((qs) => (
                <div key={qs.title} className="flex items-center justify-between text-sm">
                  <span>
                    {qs.title} ({qs.topic}) — {qs.language}
                  </span>
                  <span className="font-medium">{qs.score.toFixed(1)}/10</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Difficulty Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.difficultyPerformance.map((d) => (
                  <div key={d.difficulty}>
                    <div className="flex justify-between text-sm">
                      <span>{d.difficulty}</span>
                      <span>{d.averageScore.toFixed(1)}/10</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-blue-600"
                        style={{ width: `${d.averageScore * 10}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Language Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.languagePerformance.map((l) => (
                  <div key={l.language}>
                    <div className="flex justify-between text-sm">
                      <span>{l.language}</span>
                      <span>{l.averageScore.toFixed(1)}/10</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-200">
                      <div
                        className="h-2 rounded-full bg-green-600"
                        style={{ width: `${l.averageScore * 10}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Analytics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <p>
                <span className="font-medium text-gray-800">Coding Trend:</span>{' '}
                {report.codingTrend}
              </p>
              <p>
                <span className="font-medium text-gray-800">Problem Solving:</span>{' '}
                {report.problemSolvingTrend}
              </p>
              <p>
                <span className="font-medium text-gray-800">Complexity Handling:</span>{' '}
                {report.complexityHandling}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommended DSA Topics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {report.recommendedDsaTopics.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Learning Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-inside list-decimal space-y-1 text-sm text-gray-600">
                {report.recommendedLearningRoadmap.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommended Improvements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-gray-600">
                {report.recommendedImprovements.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Best Practices</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-gray-600">
                {report.bestPractices.map((bp) => (
                  <li key={bp}>• {bp}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Summary</CardTitle>
              <CardDescription>{report.hiringRecommendation}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{report.aiSummary}</p>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" /> Submission Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {assessment.submissions.map((s, i) => {
            const q = assessment.questions.find((q) => q.id === s.questionId);
            return (
              <div key={s.id} className="rounded-md border border-gray-100 p-4">
                <p className="text-sm text-gray-500">
                  Q{i + 1} · {q?.topic} · {s.language} · Score: {s.aiScore}/10
                </p>
                <p className="mt-1 font-medium">{q?.title}</p>
                <p className="mt-2 text-sm text-gray-600">{s.feedback}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Button asChild>
        <Link to="/coding/assessment">Start New Assessment</Link>
      </Button>
    </div>
  );
}
