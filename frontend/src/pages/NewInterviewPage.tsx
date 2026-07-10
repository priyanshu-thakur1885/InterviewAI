import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { createInterview, getResumes } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const interviewSchema = z.object({
  jobTitle: z.string().min(1, 'Job title is required'),
  jobDescription: z.string().min(10, 'Job description must be at least 10 characters'),
  resumeId: z.string().optional(),
});

type InterviewForm = z.infer<typeof interviewSchema>;

export function NewInterviewPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const { data: resumes } = useQuery({
    queryKey: ['resumes'],
    queryFn: getResumes,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InterviewForm>({
    resolver: zodResolver(interviewSchema),
  });

  const mutation = useMutation({
    mutationFn: createInterview,
    onSuccess: (interview) => {
      navigate(`/interviews/${interview.id}`);
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const onSubmit = (data: InterviewForm) => {
    setError('');
    mutation.mutate({
      jobTitle: data.jobTitle,
      jobDescription: data.jobDescription,
      resumeId: data.resumeId || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Start New Interview</h1>
        <p className="text-gray-500">
          Enter the job details to generate personalized interview questions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
          <CardDescription>
            Paste the job description to get relevant technical and behavioral questions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input
                id="jobTitle"
                placeholder="e.g. Senior Full Stack Engineer"
                {...register('jobTitle')}
              />
              {errors.jobTitle && (
                <p className="text-sm text-red-600">{errors.jobTitle.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description</Label>
              <Textarea
                id="jobDescription"
                rows={8}
                placeholder="Paste the full job description here..."
                {...register('jobDescription')}
              />
              {errors.jobDescription && (
                <p className="text-sm text-red-600">{errors.jobDescription.message}</p>
              )}
            </div>
            {resumes && resumes.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="resumeId">Resume (optional)</Label>
                <select
                  id="resumeId"
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                  {...register('resumeId')}
                >
                  <option value="">Use latest resume</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.fileName}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating Interview...' : 'Start Interview'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
