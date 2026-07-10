import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getInterviews } from '@/services/auth.service';
import { formatDate, formatScore } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Plus } from 'lucide-react';

export function InterviewsPage() {
  const { data: interviews, isLoading, error } = useQuery({
    queryKey: ['interviews'],
    queryFn: getInterviews,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4 text-red-600">
        Failed to load interviews.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Legacy Interviews</h1>
          <p className="text-gray-500">View classic text-based interview sessions</p>
        </div>
        <Button asChild>
          <Link to="/interview/new">
            <Plus className="h-4 w-4" /> New Interview
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Interview History</CardTitle>
          <CardDescription>{interviews?.length ?? 0} total interviews</CardDescription>
        </CardHeader>
        <CardContent>
          {!interviews || interviews.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-gray-500">No interviews yet.</p>
              <Button className="mt-4" asChild>
                <Link to="/interview/new">Start Your First Interview</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {interviews.map((interview) => (
                <Link
                  key={interview.id}
                  to={`/interviews/${interview.id}`}
                  className="flex items-center justify-between rounded-md border border-gray-100 p-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="font-medium">{interview.jobTitle || 'Interview'}</p>
                    <p className="text-sm text-gray-500">
                      {formatDate(interview.createdAt)} · {interview.questions.length} questions
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                        interview.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-700'
                          : interview.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {interview.status.replace('_', ' ')}
                    </span>
                    {interview.overallScore !== null && (
                      <p className="mt-1 text-sm font-semibold">
                        {formatScore(interview.overallScore)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
