import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useTechnicalInterview,
  useSubmitInterviewAnswer,
} from '@/hooks/useTechnicalInterview';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import type { TechnicalInterviewAnswer } from '@/types/technical-interview';

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function TechnicalInterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: interview, isLoading, refetch } = useTechnicalInterview(id!);
  const submitMutation = useSubmitInterviewAnswer();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [lastResult, setLastResult] = useState<TechnicalInterviewAnswer | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!interview?.startedAt) return;
    const start = new Date(interview.startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [interview?.startedAt]);

  useEffect(() => {
    if (interview?.status === 'COMPLETED') {
      navigate(`/interview/assessment/${id}/result`, { replace: true });
    }
  }, [interview?.status, id, navigate]);

  const answeredIds = useMemo(
    () => new Set(interview?.answers.map((a) => a.questionId) ?? []),
    [interview?.answers]
  );

  const firstUnansweredIndex = useMemo(() => {
    if (!interview) return 0;
    const idx = interview.questions.findIndex((q) => !answeredIds.has(q.id));
    return idx === -1 ? interview.questions.length - 1 : idx;
  }, [interview, answeredIds]);

  useEffect(() => {
    if (interview) {
      setCurrentIndex(firstUnansweredIndex);
    }
  }, [interview?.id, firstUnansweredIndex]);

  const currentQuestion = interview?.questions[currentIndex];
  const currentAnswer = interview?.answers.find(
    (a) => a.questionId === currentQuestion?.id
  );
  const progress = interview
    ? (interview.answers.length / interview.questions.length) * 100
    : 0;

  const goToQuestion = (index: number) => {
    setLastResult(null);
    setAnswer('');
    setCurrentIndex(index);
  };

  const handleSubmit = async () => {
    if (!interview || !currentQuestion || !answer.trim()) return;
    setError('');
    try {
      const result = await submitMutation.mutateAsync({
        interviewId: interview.id,
        questionId: currentQuestion.id,
        answer: answer.trim(),
      });
      setLastResult(result);
      setAnswer('');
      const updated = await refetch();
      const answerCount = updated.data?.answers.length ?? interview.answers.length + 1;
      if (answerCount >= interview.questions.length) {
        navigate(`/interview/assessment/${id}/result`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer');
    }
  };

  if (isLoading || !interview) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm text-gray-500">Loading interview...</p>
      </div>
    );
  }

  const displayResult =
    lastResult?.questionId === currentQuestion?.id
      ? lastResult
      : currentAnswer ?? null;

  const showFeedback = displayResult !== null;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/interview/assessment">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="h-4 w-4" />
          {formatElapsed(elapsed)}
        </div>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-sm">
          <span>
            Question {currentIndex + 1} of {interview.questions.length}
          </span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-blue-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardDescription>
            {currentQuestion?.topic} · {currentQuestion?.difficulty} ·{' '}
            {currentQuestion?.questionType}
          </CardDescription>
          <CardTitle className="text-lg leading-relaxed">
            {currentQuestion?.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!showFeedback ? (
            <>
              {currentQuestion?.hints && currentQuestion.hints.length > 0 && (
                <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-800">
                  <p className="font-medium">Hints</p>
                  <ul className="mt-1 list-inside list-disc">
                    {currentQuestion.hints.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Textarea
                rows={6}
                placeholder="Type your answer here..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={submitMutation.isPending}
              />
              {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => goToQuestion(currentIndex - 1)}
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!answer.trim() || submitMutation.isPending}
                >
                  {submitMutation.isPending ? 'Evaluating...' : 'Submit Answer'}
                </Button>
                <Button
                  variant="outline"
                  disabled={currentIndex >= interview.questions.length - 1}
                  onClick={() => goToQuestion(currentIndex + 1)}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-md bg-green-50 p-4">
                <p className="text-2xl font-bold text-green-700">
                  Score: {displayResult.aiScore ?? 0}/10
                </p>
                <p className="mt-2 text-sm text-green-800">{displayResult.feedback}</p>
              </div>
              {displayResult.strengths.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Strengths</p>
                  <ul className="mt-1 text-sm text-gray-700">
                    {displayResult.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {displayResult.weaknesses.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Weaknesses</p>
                  <ul className="mt-1 text-sm text-gray-700">
                    {displayResult.weaknesses.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {displayResult.improvements.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Improvements</p>
                  <ul className="mt-1 text-sm text-gray-700">
                    {displayResult.improvements.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {displayResult.idealAnswerSummary && (
                <div className="rounded-md border border-gray-100 p-3">
                  <p className="text-sm font-medium text-gray-600">Ideal Answer Summary</p>
                  <p className="mt-1 text-sm text-gray-700">
                    {displayResult.idealAnswerSummary}
                  </p>
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => goToQuestion(currentIndex - 1)}
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Button>
                <Button
                  onClick={() => {
                    if (currentIndex < interview.questions.length - 1) {
                      goToQuestion(currentIndex + 1);
                    } else {
                      navigate(`/interview/assessment/${id}/result`);
                    }
                  }}
                >
                  {currentIndex < interview.questions.length - 1
                    ? 'Next Question'
                    : 'View Results'}{' '}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
