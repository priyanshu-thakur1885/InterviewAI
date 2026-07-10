import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumes } from '@/hooks/useResume';
import { useJobDescriptions } from '@/hooks/useJobDescription';
import { useStartVoiceInterview } from '@/hooks/useVoiceInterview';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Mic } from 'lucide-react';
import { INTERVIEW_TYPES, VoiceInterviewType } from '@/types/voice-interview';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Mixed'] as const;

export function VoiceInterviewSetupPage() {
  const navigate = useNavigate();
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const startMutation = useStartVoiceInterview();

  const [resumeId, setResumeId] = useState('');
  const [jobDescriptionId, setJobDescriptionId] = useState('');
  const [interviewType, setInterviewType] = useState<VoiceInterviewType>('Mixed');
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>('Mixed');
  const [error, setError] = useState('');

  const handleStart = async () => {
    if (!resumeId || !jobDescriptionId) {
      setError('Please select both a resume and job description');
      return;
    }
    setError('');
    try {
      const interview = await startMutation.mutateAsync({
        resumeId,
        jobDescriptionId,
        interviewType,
        difficulty,
      });
      navigate(`/voice/interview/${interview.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <Mic className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="mt-4 text-2xl font-bold">AI Voice Interview</h1>
        <p className="text-gray-500">
          Simulate a real technical interview with spoken questions and adaptive follow-ups
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configure Interview</CardTitle>
          <CardDescription>Select resume, job, type, and difficulty</CardDescription>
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
                <option key={r.id} value={r.id}>{r.fileName}</option>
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
            <Label>Interview Type</Label>
            <div className="flex flex-wrap gap-2">
              {INTERVIEW_TYPES.map((t) => (
                <Button
                  key={t}
                  type="button"
                  variant={interviewType === t ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setInterviewType(t)}
                >
                  {t}
                </Button>
              ))}
            </div>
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
          </div>

          <Button
            className="w-full"
            onClick={handleStart}
            disabled={startMutation.isPending}
          >
            {startMutation.isPending
              ? 'Starting Interview... (may take up to 60s)'
              : 'Start Voice Interview'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
