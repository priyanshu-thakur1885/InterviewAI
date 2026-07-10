import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '@/services/auth.service';
import { useInterviewHistory } from '@/hooks/useTechnicalInterview';
import { useCodingHistory } from '@/hooks/useCodingAssessment';
import { useVoiceHistory } from '@/hooks/useVoiceInterview';
import { formatDate, formatScore } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  BarChart3,
  Code2,
  FileText,
  MessageSquare,
  Mic,
  Plus,
  TrendingUp,
  User,
} from 'lucide-react';

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
  });
  const { data: interviewHistory } = useInterviewHistory();
  const { data: codingHistory } = useCodingHistory();
  const { data: voiceHistoryData } = useVoiceHistory();
  const voiceHistory = voiceHistoryData?.items ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-md bg-red-50 p-4 text-red-600">
        Failed to load dashboard. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <CardHeader>
          <CardTitle className="text-2xl text-white">
            Welcome back, {data.welcome.firstName}!
          </CardTitle>
          <CardDescription className="text-blue-100">
            Ready to practice for your next interview? Let&apos;s get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" asChild>
              <Link to="/interview/assessment">
                <Plus className="h-4 w-4" /> AI Technical Interview
              </Link>
            </Button>
            <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" asChild>
              <Link to="/voice/interview">
                <Mic className="h-4 w-4" /> Voice Interview
              </Link>
            </Button>
            <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" asChild>
              <Link to="/coding/assessment">
                <Code2 className="h-4 w-4" /> Coding OA
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <MessageSquare className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.unifiedStatistics.totalSessions}</div>
            <p className="text-xs text-gray-500">All assessment types</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.unifiedStatistics.completedSessions}</div>
            <p className="text-xs text-gray-500">Across all modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatScore(data.unifiedStatistics.averageScore)}
            </div>
            <p className="text-xs text-gray-500">Weighted across modules</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Legacy Questions</CardTitle>
            <MessageSquare className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.statistics.totalQuestionsAnswered}
            </div>
            <p className="text-xs text-gray-500">Classic interview mode</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Technical Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.unifiedStatistics.technical.completed}</div>
            <p className="text-xs text-gray-500">
              of {data.unifiedStatistics.technical.total} ·{' '}
              {data.unifiedStatistics.technical.averageScore !== null
                ? formatScore(data.unifiedStatistics.technical.averageScore)
                : 'N/A'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Coding Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.unifiedStatistics.coding.completed}</div>
            <p className="text-xs text-gray-500">
              of {data.unifiedStatistics.coding.total} ·{' '}
              {data.unifiedStatistics.coding.averageScore !== null
                ? formatScore(data.unifiedStatistics.coding.averageScore)
                : 'N/A'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Voice Interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.unifiedStatistics.voice.completed}</div>
            <p className="text-xs text-gray-500">
              of {data.unifiedStatistics.voice.total} ·{' '}
              {data.unifiedStatistics.voice.averageScore !== null
                ? formatScore(data.unifiedStatistics.voice.averageScore)
                : 'N/A'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Voice Communication</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.unifiedStatistics.voice.averageCommunicationScore?.toFixed(1) ?? '—'}/10
            </div>
            <p className="text-xs text-gray-500">
              Confidence: {data.unifiedStatistics.voice.averageConfidenceScore?.toFixed(1) ?? '—'}/10
            </p>
          </CardContent>
        </Card>
      </div>

      {voiceHistory.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Voice Interview History</CardTitle>
              <CardDescription>Spoken technical interviews with AI evaluation</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/voice/interview">New Interview</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {voiceHistory.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to={
                    item.status === 'COMPLETED'
                      ? `/voice/interview/${item.id}/result`
                      : `/voice/interview/${item.id}`
                  }
                  className="rounded-md border border-gray-100 p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{item.interviewType}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{formatDate(item.date)}</p>
                  <div className="mt-2 flex justify-between text-xs">
                    <span className="rounded bg-gray-100 px-2 py-0.5">{item.difficulty}</span>
                    {item.overallScore !== null && (
                      <span className="font-medium">{item.overallScore.toFixed(1)}/10</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    {item.questionsAttempted} answered
                    {item.durationSeconds !== null && (
                      <> · {Math.floor(item.durationSeconds / 60)}m {item.durationSeconds % 60}s</>
                    )}
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {codingHistory && codingHistory.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Coding Assessment History</CardTitle>
              <CardDescription>Online coding assessments with AI evaluation</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/coding/assessment">New Assessment</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {codingHistory.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to={
                    item.status === 'COMPLETED'
                      ? `/coding/assessment/${item.id}/result`
                      : `/coding/assessment/${item.id}`
                  }
                  className="rounded-md border border-gray-100 p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium line-clamp-1">{item.jobDescription}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{formatDate(item.date)}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="rounded bg-gray-100 px-2 py-0.5">{item.difficulty ?? 'Mixed'}</span>
                    <span className="text-gray-500">{item.language}</span>
                  </div>
                  {item.averageScore !== null && (
                    <p className="mt-1 text-sm font-medium">{item.averageScore.toFixed(1)}/10</p>
                  )}
                  <p className="mt-1 text-xs text-gray-400">
                    {item.questionsAttempted}/{item.totalQuestions} attempted
                    {item.timeTakenMs !== null && (
                      <> · {Math.floor(item.timeTakenMs / 60000)}m {Math.floor((item.timeTakenMs % 60000) / 1000)}s</>
                    )}
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {interviewHistory && interviewHistory.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>AI Interview History</CardTitle>
              <CardDescription>Technical assessment sessions powered by Gemini</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/interview/assessment">New Assessment</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {interviewHistory.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  to={
                    item.status === 'COMPLETED'
                      ? `/interview/assessment/${item.id}/result`
                      : `/interview/assessment/${item.id}`
                  }
                  className="rounded-md border border-gray-100 p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium line-clamp-1">{item.jobDescription}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{formatDate(item.date)}</p>
                  <p className="mt-1 text-xs text-gray-500">Resume: {item.resumeUsed}</p>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="rounded bg-gray-100 px-2 py-0.5">{item.difficulty ?? 'Mixed'}</span>
                    {item.averageScore !== null && (
                      <span className="font-medium">{item.averageScore.toFixed(1)}/10</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    {item.answeredQuestions}/{item.totalQuestions} answered
                  </p>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Legacy Interviews</CardTitle>
            <CardDescription>Classic text-based interview sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentInterviews.length === 0 ? (
              <p className="text-sm text-gray-500">No interviews yet. Start your first one!</p>
            ) : (
              <div className="space-y-3">
                {data.recentInterviews.map((interview) => (
                  <Link
                    key={interview.id}
                    to={`/interviews/${interview.id}`}
                    className="flex items-center justify-between rounded-md border border-gray-100 p-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium">{interview.jobTitle || 'Interview'}</p>
                      <p className="text-sm text-gray-500">{formatDate(interview.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                          interview.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {interview.status}
                      </span>
                      {interview.overallScore !== null && (
                        <p className="mt-1 text-sm font-medium">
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

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/voice/interview">Voice Interview</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/coding/assessment">Coding OA</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/interview/assessment">AI Assessment</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/interview/new">Legacy Interview</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/profile">Upload Resume</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/interviews">View All Interviews</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" /> Resume Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.resumeStatus.hasResume && data.resumeStatus.latestResume ? (
                <div>
                  <p className="font-medium">{data.resumeStatus.latestResume.fileName}</p>
                  <p className="text-sm text-gray-500">
                    Uploaded {formatDate(data.resumeStatus.latestResume.uploadedAt)}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-500">No resume uploaded yet.</p>
                  <Button variant="link" className="mt-2 h-auto p-0" asChild>
                    <Link to="/profile">Upload your resume</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" /> Profile Completion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-2xl font-bold">{data.profileCompletion.percentage}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-blue-600 transition-all"
                  style={{ width: `${data.profileCompletion.percentage}%` }}
                />
              </div>
              {data.profileCompletion.missing.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-gray-500">
                  {data.profileCompletion.missing.map((item) => (
                    <li key={item}>- {item}</li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                {data.recommendations.map((rec, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-blue-600">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
