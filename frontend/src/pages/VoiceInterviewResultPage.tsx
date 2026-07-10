import { Link, useParams } from 'react-router-dom';
import { useVoiceInterview } from '@/hooks/useVoiceInterview';
import { formatDate } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, Mic, Trophy } from 'lucide-react';

function formatDuration(seconds: number | null): string {
  if (!seconds) return 'N/A';
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export function VoiceInterviewResultPage() {
  const { id } = useParams<{ id: string }>();
  const { data: interview, isLoading } = useVoiceInterview(id!);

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
          <Link to="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Voice Interview Results</h1>
          <p className="text-gray-500">
            {interview.interviewType} · {formatDate(interview.createdAt)} ·{' '}
            {formatDuration(interview.durationSeconds)}
          </p>
        </div>
      </div>

      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Trophy className="h-6 w-6" /> Overall Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-700">
              {(report?.overallTechnicalScore ?? interview.technicalScore)?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-xs text-blue-600">Technical</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-700">
              {(report?.communicationScore ?? interview.communicationScore)?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-xs text-blue-600">Communication</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-700">
              {(report?.confidenceScore ?? interview.confidenceScore)?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-xs text-blue-600">Confidence</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-700">
              {(report?.problemSolvingScore ?? interview.problemSolvingScore)?.toFixed(1) ?? '—'}/10
            </p>
            <p className="text-xs text-blue-600">Problem Solving</p>
          </div>
        </CardContent>
      </Card>

      {report && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Hiring Recommendation</CardTitle>
              <CardDescription>{report.overallRecommendation}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{report.aiSummary}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Analytics Trends</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-600">
              <p><span className="font-medium">Speaking Confidence:</span> {report.speakingConfidenceTrend}</p>
              <p><span className="font-medium">Avg Answer Length:</span> {report.averageAnswerLength} words</p>
              <p><span className="font-medium">Technical Accuracy:</span> {report.technicalAccuracyTrend}</p>
              <p><span className="font-medium">Communication:</span> {report.communicationTrend}</p>
              <p><span className="font-medium">Improvement:</span> {report.improvementTrend}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Learning Suggestions</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm text-gray-600">
                {report.learningSuggestions.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}

      {interview.transcript && interview.transcript.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5" /> Full Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-96 space-y-3 overflow-y-auto text-sm">
            {interview.transcript.map((entry, i) => (
              <div
                key={i}
                className={`rounded-md p-3 ${entry.role === 'interviewer' ? 'bg-blue-50' : 'bg-gray-50'}`}
              >
                <p className="text-xs font-medium capitalize text-gray-500">{entry.role}</p>
                <p className="text-gray-700">{entry.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Button asChild>
        <Link to="/voice/interview">Start New Voice Interview</Link>
      </Button>
    </div>
  );
}
