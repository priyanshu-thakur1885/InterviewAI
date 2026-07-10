import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useJobDescriptions,
  useCreateJobDescription,
  useUpdateJobDescription,
  useDeleteJobDescription,
  useJobMatch,
} from '@/hooks/useJobDescription';
import { useResumes } from '@/hooks/useResume';
import { formatDate } from '@/utils/cn';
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
import { Pencil, Trash2, GitCompareArrows } from 'lucide-react';

const jdSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  company: z.string().min(1, 'Company is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

type JdForm = z.infer<typeof jdSchema>;

export function JobDescriptionPage() {
  const navigate = useNavigate();
  const { data: jobDescriptions, isLoading } = useJobDescriptions();
  const { data: resumes } = useResumes();
  const createMutation = useCreateJobDescription();
  const updateMutation = useUpdateJobDescription();
  const deleteMutation = useDeleteJobDescription();
  const matchMutation = useJobMatch();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [matchResumeId, setMatchResumeId] = useState('');
  const [matchJdId, setMatchJdId] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JdForm>({
    resolver: zodResolver(jdSchema),
  });

  const onSubmit = async (data: JdForm) => {
    setError('');
    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data });
        setEditingId(null);
      } else {
        await createMutation.mutateAsync(data);
      }
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    }
  };

  const startEdit = (jd: { id: string; title: string; company: string; description: string }) => {
    setEditingId(jd.id);
    reset({ title: jd.title, company: jd.company, description: jd.description });
  };

  const handleMatch = async () => {
    if (!matchResumeId || !matchJdId) {
      setError('Select both a resume and job description');
      return;
    }
    setError('');
    try {
      const result = await matchMutation.mutateAsync({
        resumeId: matchResumeId,
        jobDescriptionId: matchJdId,
      });
      navigate(`/match/${result.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Match failed');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job Descriptions</h1>
        <p className="text-gray-500">Save and manage job descriptions for resume matching</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Job Description' : 'Add Job Description'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title</Label>
                <Input id="title" placeholder="Senior Software Engineer" {...register('title')} />
                {errors.title && (
                  <p className="text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" placeholder="Acme Corp" {...register('company')} />
                {errors.company && (
                  <p className="text-sm text-red-600">{errors.company.message}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Job Description</Label>
              <Textarea
                id="description"
                rows={8}
                placeholder="Paste the full job description..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingId ? 'Update' : 'Save'} Job Description
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null);
                    reset({ title: '', company: '', description: '' });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitCompareArrows className="h-5 w-5" /> Match Resume with Job
          </CardTitle>
          <CardDescription>Compare your resume against a saved job description</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Select Resume</Label>
              <select
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                value={matchResumeId}
                onChange={(e) => setMatchResumeId(e.target.value)}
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
                value={matchJdId}
                onChange={(e) => setMatchJdId(e.target.value)}
              >
                <option value="">Choose job description...</option>
                {jobDescriptions?.map((jd) => (
                  <option key={jd.id} value={jd.id}>
                    {jd.title} at {jd.company}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Button onClick={handleMatch} disabled={matchMutation.isPending}>
            {matchMutation.isPending ? 'Analyzing Match...' : 'Run Match Analysis'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Job Descriptions</CardTitle>
          <CardDescription>{jobDescriptions?.length ?? 0} saved</CardDescription>
        </CardHeader>
        <CardContent>
          {!jobDescriptions || jobDescriptions.length === 0 ? (
            <p className="text-sm text-gray-500">No job descriptions saved yet.</p>
          ) : (
            <div className="space-y-3">
              {jobDescriptions.map((jd) => (
                <div
                  key={jd.id}
                  className="rounded-md border border-gray-100 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{jd.title}</p>
                      <p className="text-sm text-gray-500">
                        {jd.company} · {formatDate(jd.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => startEdit(jd)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(jd.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-gray-600">{jd.description}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
