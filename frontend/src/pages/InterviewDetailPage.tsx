import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getInterview,
  submitAnswer,
  getInterviewFeedback,
} from '@/services/auth.service';
import { formatScore } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, CheckCircle } from 'lucide-react';

export function InterviewDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submitError, setSubmitError] = useState('');

  const { data: interview, isLoading, error } = useQuery({
    queryKey: ['interview', id],
    queryFn: () => getInterview(id!),
    enabled: !!id,
  });

  const { data: feedback } = useQuery({
    queryKey: ['interview-feedback', id],
    queryFn: () => getInterviewFeedback(id!),
    enabled: !!id && interview?.status === 'COMPLETED',
  });

  const submitMutation = useMutation({
    mutationFn: (data: { questionId: string; answer: string }) =>
      submitAnswer(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview', id] });
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setCurrentAnswer('');
      setSubmitError('');
    },
    onError: (err: Error) => {
      setSubmitError(err.message);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="rounded-md bg-red-50 p-4 text-red-600">
        Interview not found.
      </div>
    );
  }

  const answeredQuestionIds = new Set(interview.answers.map((a) => a.questionId));
  const currentQuestion = interview.questions.find(
    (q) => !answeredQuestionIds.has(q.id)
  );
  const isCompleted = interview.status === 'COMPLETED';

  const handleSubmitAnswer = () => {
    if (!currentQuestion || !currentAnswer.trim()) return;
    submitMutation.mutate({
      questionId: currentQuestion.id,
      answer: currentAnswer.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/interviews">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{interview.jobTitle || 'Interview'}</h1>
          <p className="text-gray-500">
            {interview.answers.length} of {interview.questions.length} questions answered
          </p>
        </div>
      </div>

      {isCompleted && feedback && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" /> Interview Complete
            </CardTitle>
            <CardDescription className="text-green-700">
              Overall Score: {formatScore(feedback.overallScore)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-green-800">{feedback.feedback}</p>
          </CardContent>
        </Card>
      )}

      {!isCompleted && currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle>Question {interview.answers.length + 1}</CardTitle>
            <CardDescription>
              {currentQuestion.category} · {currentQuestion.difficulty}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg">{currentQuestion.question}</p>
            <div className="space-y-2">
              <Label htmlFor="answer">Your Answer</Label>
              <Textarea
                id="answer"
                rows={6}
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here..."
              />
            </div>
            {submitError && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {submitError}
              </div>
            )}
            <Button
              onClick={handleSubmitAnswer}
              disabled={!currentAnswer.trim() || submitMutation.isPending}
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Answer'}
            </Button>
          </CardContent>
        </Card>
      )}

      {interview.answers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Answers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {interview.answers.map((answer) => {
              const question = interview.questions.find(
                (q) => q.id === answer.questionId
              );
              return (
                <div key={answer.id} className="rounded-md border border-gray-100 p-4">
                  <p className="font-medium">{question?.question}</p>
                  <p className="mt-2 text-sm text-gray-600">{answer.answer}</p>
                  {answer.score !== null && (
                    <div className="mt-3 rounded-md bg-blue-50 p-3">
                      <p className="text-sm font-medium text-blue-800">
                        Score: {formatScore(answer.score)}
                      </p>
                      {answer.feedback && (
                        <p className="mt-1 text-sm text-blue-700">{answer.feedback}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {isCompleted && feedback && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Feedback</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {feedback.answers.map((item) => (
              <div key={item.questionId} className="rounded-md border border-gray-100 p-4">
                <p className="font-medium">{item.question}</p>
                <p className="mt-2 text-sm text-gray-600">{item.answer}</p>
                <div className="mt-3 flex items-center gap-4">
                  <span className="text-sm font-semibold">
                    Score: {formatScore(item.score)}
                  </span>
                </div>
                {item.feedback && (
                  <p className="mt-2 text-sm text-gray-500">{item.feedback}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
