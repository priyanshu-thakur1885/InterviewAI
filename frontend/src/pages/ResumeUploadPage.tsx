import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Upload, FileText, CheckCircle } from 'lucide-react';
import { useResumes, useResumeUpload, useResumeDelete, useResumeReplace } from '@/hooks/useResume';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn, formatDate } from '@/utils/cn';

const MAX_SIZE = 5 * 1024 * 1024;

function validatePdf(file: File): string | null {
  if (file.type !== 'application/pdf') {
    return 'Only PDF files are allowed';
  }
  if (file.size > MAX_SIZE) {
    return 'File size must not exceed 5MB';
  }
  return null;
}

export function ResumeUploadPage() {
  const { data: resumes } = useResumes();
  const uploadMutation = useResumeUpload();
  const deleteMutation = useResumeDelete();
  const replaceMutation = useResumeReplace();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [progress, setProgress] = useState(0);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const handleUpload = useCallback(
    async (file: File, replace = false) => {
      const validationError = validatePdf(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setError('');
      setSuccess('');
      setProgress(0);

      try {
        await uploadMutation.mutateAsync({
          file,
          replace,
          onProgress: setProgress,
        });
        setSuccess('Resume uploaded successfully');
        setProgress(100);
        setTimeout(() => setProgress(0), 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed');
        setProgress(0);
      }
    },
    [uploadMutation]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    [handleUpload]
  );

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>, replace = false) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file, replace);
    e.target.value = '';
  };

  const activeResume = resumes?.find((r) => r.isActive);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resume Upload</h1>
        <p className="text-gray-500">Upload your PDF resume for AI-powered analysis</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Resume</CardTitle>
          <CardDescription>PDF only, maximum 5MB</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={cn(
              'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors',
              dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            )}
          >
            <Upload className="h-10 w-10 text-gray-400" />
            <p className="mt-4 text-sm text-gray-600">Drag and drop your PDF resume here</p>
            <p className="text-xs text-gray-400">or</p>
            <Button
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
            >
              Browse Files
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => onFileSelect(e)}
            />
          </div>

          {uploadMutation.isPending && progress > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}
          {success && (
            <div className="flex items-center gap-2 rounded-md bg-green-50 p-3 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" /> {success}
            </div>
          )}
        </CardContent>
      </Card>

      {activeResume && (
        <Card>
          <CardHeader>
            <CardTitle>Active Resume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium">{activeResume.fileName}</p>
                  <p className="text-sm text-gray-500">
                    {(activeResume.fileSize / 1024).toFixed(1)} KB ·{' '}
                    {formatDate(activeResume.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/resume/${activeResume.id}`}>View</Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setReplaceTargetId(activeResume.id);
                    replaceInputRef.current?.click();
                  }}
                >
                  Replace
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteMutation.mutate(activeResume.id)}
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file && replaceTargetId) {
            const validationError = validatePdf(file);
            if (validationError) {
              setError(validationError);
              return;
            }
            try {
              await replaceMutation.mutateAsync({ id: replaceTargetId, file });
              setSuccess('Resume replaced successfully');
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Replace failed');
            }
          }
          e.target.value = '';
        }}
      />

      <div className="flex gap-2">
        <Button variant="outline" asChild>
          <Link to="/resume/history">View History</Link>
        </Button>
        {activeResume && (
          <Button asChild>
            <Link to={`/resume/${activeResume.id}/analysis`}>Analyze Resume</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
