import { Link } from 'react-router-dom';
import { useResumes, useResumeDelete } from '@/hooks/useResume';
import { formatDate } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FileText, Trash2 } from 'lucide-react';
import { getResumeDownloadUrl } from '@/services/resume.service';
import { getAccessToken } from '@/services/api';

export function ResumeHistoryPage() {
  const { data: resumes, isLoading } = useResumes();
  const deleteMutation = useResumeDelete();

  const handleDownload = async (id: string, fileName: string) => {
    const token = getAccessToken();
    const response = await fetch(getResumeDownloadUrl(id), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Resume History</h1>
          <p className="text-gray-500">{resumes?.length ?? 0} resumes uploaded</p>
        </div>
        <Button asChild>
          <Link to="/resume/upload">Upload Resume</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Resumes</CardTitle>
          <CardDescription>View, download, or manage your resume history</CardDescription>
        </CardHeader>
        <CardContent>
          {!resumes || resumes.length === 0 ? (
            <p className="py-8 text-center text-gray-500">No resumes uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex items-center justify-between rounded-md border border-gray-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-gray-400" />
                    <div>
                      <p className="font-medium">
                        {resume.fileName}
                        {resume.isActive && (
                          <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                            Active
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(resume.createdAt)} · {(resume.fileSize / 1024).toFixed(1)} KB
                        {resume.hasParsedContent && ' · Parsed'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/resume/${resume.id}`}>View</Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(resume.id, resume.fileName)}
                    >
                      Download
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/resume/${resume.id}/analysis`}>Analyze</Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(resume.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
