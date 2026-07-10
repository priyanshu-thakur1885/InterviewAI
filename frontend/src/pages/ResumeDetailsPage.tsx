import { Link, useParams } from 'react-router-dom';
import { useResume } from '@/hooks/useResume';
import { formatDate } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, FileText } from 'lucide-react';
import { getResumeDownloadUrl } from '@/services/resume.service';
import { getAccessToken } from '@/services/api';

export function ResumeDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading, error } = useResume(id!);

  const handleDownload = async () => {
    if (!resume) return;
    const token = getAccessToken();
    const response = await fetch(getResumeDownloadUrl(resume.id), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resume.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !resume) {
    return <div className="rounded-md bg-red-50 p-4 text-red-600">Resume not found.</div>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/resume/history">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Resume Details</h1>
          <p className="text-gray-500">{resume.fileName}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" /> {resume.fileName}
          </CardTitle>
          <CardDescription>
            Uploaded {formatDate(resume.createdAt)}
            {resume.isActive && ' · Active resume'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">File Size</span>
              <p className="font-medium">{(resume.fileSize / 1024).toFixed(1)} KB</p>
            </div>
            <div>
              <span className="text-gray-500">Format</span>
              <p className="font-medium">PDF</p>
            </div>
            <div>
              <span className="text-gray-500">Parsed</span>
              <p className="font-medium">{resume.hasParsedContent ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <span className="text-gray-500">Analyses</span>
              <p className="font-medium">{resume.analysisCount}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={handleDownload}>
              Download
            </Button>
            <Button asChild>
              <Link to={`/resume/${resume.id}/analysis`}>Analyze Resume</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/job-description">Match with Job</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {resume.parsedContent && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Text Preview</CardTitle>
            <CardDescription>Raw text parsed from your PDF resume</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-gray-50 p-4 text-xs text-gray-700">
              {resume.parsedContent.substring(0, 3000)}
              {resume.parsedContent.length > 3000 && '...'}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
