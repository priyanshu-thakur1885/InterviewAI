import { Link, useParams } from 'react-router-dom';
import { useResumeAnalysis, useAnalyzeResume } from '@/hooks/useResume';
import { TagList, ScoreBar } from '@/components/profile/ProfileCards';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, Brain } from 'lucide-react';

export function ResumeAnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const { data: analysis, isLoading, refetch } = useResumeAnalysis(id!);
  const analyzeMutation = useAnalyzeResume();

  const handleAnalyze = async () => {
    await analyzeMutation.mutateAsync(id!);
    await refetch();
  };

  if (isLoading || analyzeMutation.isPending) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        {analyzeMutation.isPending && (
          <p className="text-sm text-gray-500">AI is analyzing your resume...</p>
        )}
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="mx-auto max-w-lg space-y-6 text-center">
        <Brain className="mx-auto h-16 w-16 text-blue-600" />
        <h1 className="text-2xl font-bold">Resume Analysis</h1>
        <p className="text-gray-500">
          Run AI analysis to extract skills, experience, ATS score, and career insights.
        </p>
        <Button onClick={handleAnalyze} disabled={analyzeMutation.isPending}>
          {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze Resume'}
        </Button>
        <Button variant="outline" asChild>
          <Link to={`/resume/${id}`}>Back to Resume</Link>
        </Button>
      </div>
    );
  }

  const { profile, ats, summary } = analysis;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/resume/${id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Resume Analysis</h1>
          <p className="text-gray-500">AI-powered candidate profile and ATS evaluation</p>
        </div>
        <Button
          className="ml-auto"
          variant="outline"
          onClick={handleAnalyze}
          disabled={analyzeMutation.isPending}
        >
          Re-analyze
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>ATS Score</CardTitle>
            <CardDescription>Applicant Tracking System readiness</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <span className="text-5xl font-bold text-blue-600">
                {Math.round(ats.overallAtsScore)}
              </span>
              <span className="text-2xl text-gray-400">/100</span>
            </div>
            <ScoreBar label="Keyword Match" score={ats.keywordMatch} />
            <ScoreBar label="Formatting" score={ats.formattingScore} />
            <ScoreBar label="Technical Skills" score={ats.technicalSkillsScore} />
            <ScoreBar label="Projects" score={ats.projectScore} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Candidate Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {summary && (
              <p className="text-sm text-gray-600">{summary}</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="text-sm text-gray-500">Full Name</span>
              <p className="font-medium">{profile.fullName ?? 'Not detected'}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Career Level</span>
              <p className="font-medium">{profile.careerLevel}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Email</span>
              <p className="font-medium">{profile.email ?? 'Not detected'}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Phone</span>
              <p className="font-medium">{profile.phone ?? 'Not detected'}</p>
            </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">General Skills</p>
            <TagList items={profile.skills} emptyMessage="No skills detected" />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Programming Languages</p>
            <TagList items={profile.programmingLanguages} variant="success" />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Frameworks</p>
            <TagList items={profile.frameworks} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Databases</p>
            <TagList items={profile.databases} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">Cloud</p>
            <TagList items={profile.cloud} />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-600">AI Technologies</p>
            <TagList items={profile.aiTechnologies} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <TagList items={profile.strengths} variant="success" emptyMessage="None identified" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Weaknesses</CardTitle>
          </CardHeader>
          <CardContent>
            <TagList items={profile.weaknesses} variant="warning" emptyMessage="None identified" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Missing Keywords</CardTitle>
          <CardDescription>Keywords to add for better ATS performance</CardDescription>
        </CardHeader>
        <CardContent>
          <TagList items={ats.missingKeywords} variant="danger" emptyMessage="No missing keywords" />
        </CardContent>
      </Card>

      {profile.projects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.projects.map((project) => (
              <div key={project.name} className="rounded-md border border-gray-100 p-4">
                <p className="font-medium">{project.name}</p>
                <p className="mt-1 text-sm text-gray-600">{project.description}</p>
                <div className="mt-2">
                  <TagList items={project.technologies} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {profile.experience.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.experience.map((exp) => (
              <div key={`${exp.company}-${exp.title}`} className="border-b border-gray-100 pb-4 last:border-0">
                <p className="font-medium">{exp.title}</p>
                <p className="text-sm text-gray-500">
                  {exp.company} · {exp.duration}
                </p>
                <p className="mt-1 text-sm text-gray-600">{exp.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {ats.improvementSuggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Improvement Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              {ats.improvementSuggestions.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-blue-600">•</span> {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
