import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumes } from '@/hooks/useResume';
import { useJobDescriptions } from '@/hooks/useJobDescription';
import { useGenerateCodingAssessment } from '@/hooks/useCodingAssessment';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Code2 } from 'lucide-react';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Mixed'] as const;

export function CodingAssessmentSetupPage() {
  const navigate = useNavigate();
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const generateMutation = useGenerateCodingAssessment();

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
      const assessment = await generateMutation.mutateAsync({
        resumeId,
        jobDescriptionId,
        difficulty,
      });
      navigate(`/coding/assessment/${assessment.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate assessment');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <Code2 className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="mt-4 text-2xl font-bold">AI Coding Assessment</h1>
        <p className="text-gray-500">
          Personalized Online Assessment with AI-generated coding problems
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure Assessment</CardTitle>
          <CardDescription>
            Select resume, job description, and difficulty level
          </CardDescription>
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
              Mixed generates 2 Easy, 2 Medium, and 1 Hard problem
            </p>
          </div>

          <Button
            className="w-full"
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending
              ? 'Generating Assessment... (may take up to 90s)'
              : 'Generate Coding Assessment'}
          </Button>
          {generateMutation.isPending && (
            <p className="text-center text-xs text-gray-500">
              AI is creating 5 personalized coding problems
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
