import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumes } from '@/hooks/useResume';
import { useJobDescriptions } from '@/hooks/useJobDescription';
import { useGenerateInterview } from '@/hooks/useTechnicalInterview';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Brain } from 'lucide-react';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Mixed'] as const;

export function TechnicalInterviewSetupPage() {
  const navigate = useNavigate();
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const generateMutation = useGenerateInterview();

  const [resumeId, setResumeId] = useState('');
  const [jobDescriptionId, setJobDescriptionId] = useState('');
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>('Mixed');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!resumeId || !jobDescriptionId) {
      setError('Please select both a resume and job description');
      return;
    }
    setError('');
    try {
      const interview = await generateMutation.mutateAsync({
        resumeId,
        jobDescriptionId,
        difficulty,
      });
      navigate(`/interview/assessment/${interview.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate interview');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <Brain className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="mt-4 text-2xl font-bold">AI Technical Interview</h1>
        <p className="text-gray-500">
          Generate a personalized 12-question interview from your resume, job description, and AI analysis
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure Interview</CardTitle>
          <CardDescription>Select resume, job description, and difficulty level</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <div className="space-y-2">
            <Label>Select Resume</Label>
            <select
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
            >
              <option value="">Choose resume...</option>
              {resumes?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.fileName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Select Job Description</Label>
            <select
              className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
              value={jobDescriptionId}
              onChange={(e) => setJobDescriptionId(e.target.value)}
            >
              <option value="">Choose job description...</option>
              {jobDescriptions?.map((jd) => (
                <option key={jd.id} value={jd.id}>
                  {jd.title} at {jd.company}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Difficulty</Label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <Button
                  key={d}
                  type="button"
                  variant={difficulty === d ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </Button>
              ))}
            </div>
            <p className="text-xs text-gray-500">
              Mixed generates 4 Easy, 4 Medium, and 4 Hard questions
            </p>
          </div>

          <Button
            className="w-full"
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending
              ? 'Generating Interview... (may take up to 90s)'
              : 'Generate Interview'}
          </Button>
          {generateMutation.isPending && (
            <p className="text-center text-xs text-gray-500">
              AI is creating 12 personalized questions from your resume and job description
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
