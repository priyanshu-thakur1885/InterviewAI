import { Link, useParams } from 'react-router-dom';
import { useJobMatchResult } from '@/hooks/useJobDescription';
import { TagList, ScoreBar } from '@/components/profile/ProfileCards';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export function MatchResultPage() {
  const { matchId } = useParams<{ matchId: string }>();
  const { data: match, isLoading, error } = useJobMatchResult(matchId!);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm text-gray-500">Loading match results...</p>
      </div>
    );
  }

  if (error || !match) {
    return <div className="rounded-md bg-red-50 p-4 text-red-600">Match result not found.</div>;
  }

  const { match: result } = match;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/job-description">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Match Result</h1>
          <p className="text-gray-500">
            Difficulty: {result.interviewDifficulty}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Skill Match</CardTitle>
          <CardDescription>How well your resume aligns with the job description</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 text-center">
            <span className="text-5xl font-bold text-blue-600">
              {Math.round(result.skillMatchPercent)}
            </span>
            <span className="text-2xl text-gray-400">%</span>
          </div>
          <ScoreBar label="Skill Match" score={result.skillMatchPercent} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Matched Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <TagList items={result.matchedSkills} variant="success" emptyMessage="No matched skills" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Missing Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <TagList items={result.missingSkills} variant="danger" emptyMessage="No missing skills" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommended Skills</CardTitle>
          <CardDescription>Skills to learn or highlight before the interview</CardDescription>
        </CardHeader>
        <CardContent>
          <TagList items={result.recommendedSkills} variant="warning" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expected Interview Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            {result.expectedInterviewTopics.map((topic) => (
              <li key={topic} className="flex gap-2">
                <span className="text-blue-600">•</span> {topic}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Likely Technical Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm text-gray-600">
            {result.likelyTechnicalQuestions.map((q, i) => (
              <li key={q} className="flex gap-2">
                <span className="font-medium text-gray-400">{i + 1}.</span> {q}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company Expectations</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            {result.companyExpectations.map((exp) => (
              <li key={exp} className="flex gap-2">
                <span className="text-blue-600">•</span> {exp}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
