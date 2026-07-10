import { Link, useParams } from 'react-router-dom';
import { useTechnicalInterview } from '@/hooks/useTechnicalInterview';
import { formatDate } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, Trophy } from 'lucide-react';

export function TechnicalInterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const { data: interview, isLoading } = useTechnicalInterview(id!);

  if (isLoading || !interview) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const report = interview.report;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Interview Results</h1>
          <p className="text-gray-500">
            {interview.jobTitle} · {formatDate(interview.createdAt)}
          </p>
        </div>
      </div>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Trophy className="h-6 w-6" />
            Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-700">
              {report?.overallScore?.toFixed(1) ?? '—'}/10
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
            <p className="text-lg font-bold text-blue-700">
              {report?.overallRating ?? interview.difficulty}
            </p>
            <p className="text-sm text-blue-600">Overall Rating</p>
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
                <ul className="space-y-1 text-sm text-gray-600">
                  {report.strongTopics.map((t) => (
                    <li key={t} className="text-green-700">• {t}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Weak Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm text-gray-600">
                  {report.weakTopics.map((t) => (
                    <li key={t} className="text-red-700">• {t}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Topic-Wise Scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.topicScores.map((ts) => (
                <div key={ts.topic}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{ts.topic}</span>
                    <span>{ts.averageScore.toFixed(1)}/10</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: `${ts.averageScore * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommended Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {report.recommendedSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-medium text-yellow-800"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Interview Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{report.aiInterviewSummary}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hiring Recommendation</CardTitle>
              <CardDescription>{report.hiringRecommendation}</CardDescription>
            </CardHeader>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Question Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {interview.answers.map((a, i) => {
            const q = interview.questions.find((q) => q.id === a.questionId);
            return (
              <div key={a.id} className="rounded-md border border-gray-100 p-4">
                <p className="text-sm text-gray-500">
                  Q{i + 1} · {q?.topic} · Score: {a.aiScore}/10
                </p>
                <p className="mt-1 font-medium">{q?.question}</p>
                <p className="mt-2 text-sm text-gray-600">{a.feedback}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Button asChild>
        <Link to="/interview/assessment">Start New Interview</Link>
      </Button>
    </div>
  );
}
