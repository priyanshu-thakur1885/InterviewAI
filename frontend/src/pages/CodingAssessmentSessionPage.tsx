import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useCodingAssessment,
  useSubmitCodingSolution,
} from '@/hooks/useCodingAssessment';
import { CodeEditor } from '@/components/coding/CodeEditor';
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
import { ArrowLeft, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import type { CodingLanguage, CodingSubmission } from '@/types/coding-assessment';
import { LANGUAGE_OPTIONS } from '@/types/coding-assessment';

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function CodingAssessmentSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: assessment, isLoading, refetch } = useCodingAssessment(id!);
  const submitMutation = useSubmitCodingSolution();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [language, setLanguage] = useState<CodingLanguage>('python');
  const [code, setCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [lastResult, setLastResult] = useState<CodingSubmission | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!assessment?.startedAt) return;
    const start = new Date(assessment.startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [assessment?.startedAt]);

  useEffect(() => {
    if (assessment?.status === 'COMPLETED') {
      navigate(`/coding/assessment/${id}/result`, { replace: true });
    }
  }, [assessment?.status, id, navigate]);

  const submittedIds = useMemo(
    () => new Set(assessment?.submissions.map((s) => s.questionId) ?? []),
    [assessment?.submissions]
  );

  const firstUnansweredIndex = useMemo(() => {
    if (!assessment) return 0;
    const idx = assessment.questions.findIndex((q) => !submittedIds.has(q.id));
    return idx === -1 ? assessment.questions.length - 1 : idx;
  }, [assessment, submittedIds]);

  useEffect(() => {
    if (assessment) setCurrentIndex(firstUnansweredIndex);
  }, [assessment?.id, firstUnansweredIndex]);

  const currentQuestion = assessment?.questions[currentIndex];
  const currentSubmission = assessment?.submissions.find(
    (s) => s.questionId === currentQuestion?.id
  );

  useEffect(() => {
    if (currentQuestion) {
      const starter = currentQuestion.starterCode[language] ?? '';
      if (!submittedIds.has(currentQuestion.id)) {
        setCode(starter);
      }
    }
  }, [currentQuestion?.id, language]);

  useEffect(() => {
    if (currentSubmission) {
      setCode(currentSubmission.code);
      setLanguage(currentSubmission.language);
    }
  }, [currentSubmission?.id]);

  const progress = assessment
    ? (assessment.submissions.length / assessment.questions.length) * 100
    : 0;

  const goToQuestion = (index: number) => {
    setLastResult(null);
    setExplanation('');
    setCurrentIndex(index);
    const q = assessment?.questions[index];
    if (q && !submittedIds.has(q.id)) {
      setCode(q.starterCode[language] ?? '');
    }
  };

  const handleReset = () => {
    if (currentQuestion) {
      setCode(currentQuestion.starterCode[language] ?? '');
    }
  };

  const handleSubmit = async () => {
    if (!assessment || !currentQuestion || !code.trim()) return;
    setError('');
    try {
      const result = await submitMutation.mutateAsync({
        assessmentId: assessment.id,
        questionId: currentQuestion.id,
        language,
        code: code.trim(),
        explanation: explanation.trim() || undefined,
      });
      setLastResult(result);
      setExplanation('');
      const updated = await refetch();
      const count = updated.data?.submissions.length ?? assessment.submissions.length + 1;
      if (count >= assessment.questions.length) {
        navigate(`/coding/assessment/${id}/result`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit code');
    }
  };

  if (isLoading || !assessment) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm text-gray-500">Loading assessment...</p>
      </div>
    );
  }

  const displayResult =
    lastResult?.questionId === currentQuestion?.id
      ? lastResult
      : currentSubmission ?? null;

  const showFeedback = displayResult !== null;
  const isSubmitted = currentQuestion ? submittedIds.has(currentQuestion.id) : false;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/coding/assessment">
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
            Problem {currentIndex + 1} of {assessment.questions.length}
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

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="max-h-[calc(100vh-220px)] overflow-y-auto">
          <CardHeader>
            <CardDescription>
              {currentQuestion?.topic} · {currentQuestion?.difficulty}
            </CardDescription>
            <CardTitle>{currentQuestion?.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-medium text-gray-700">Problem Statement</p>
              <p className="mt-1 whitespace-pre-wrap text-gray-600">
                {currentQuestion?.description}
              </p>
            </div>
            {currentQuestion?.inputFormat && (
              <div>
                <p className="font-medium text-gray-700">Input Format</p>
                <p className="mt-1 text-gray-600">{currentQuestion.inputFormat}</p>
              </div>
            )}
            {currentQuestion?.outputFormat && (
              <div>
                <p className="font-medium text-gray-700">Output Format</p>
                <p className="mt-1 text-gray-600">{currentQuestion.outputFormat}</p>
              </div>
            )}
            {currentQuestion && currentQuestion.constraints.length > 0 && (
              <div>
                <p className="font-medium text-gray-700">Constraints</p>
                <ul className="mt-1 list-inside list-disc text-gray-600">
                  {currentQuestion.constraints.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            {currentQuestion && currentQuestion.examples.length > 0 && (
              <div>
                <p className="font-medium text-gray-700">Examples</p>
                {currentQuestion.examples.map((ex, i) => (
                  <div key={i} className="mt-2 rounded-md bg-gray-50 p-3 font-mono text-xs">
                    <p>Input: {ex.input}</p>
                    <p>Output: {ex.output}</p>
                    {ex.explanation && (
                      <p className="mt-1 font-sans text-gray-500">{ex.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            {currentQuestion && currentQuestion.visibleTestCases.length > 0 && (
              <div>
                <p className="font-medium text-gray-700">Sample Test Cases</p>
                {currentQuestion.visibleTestCases.map((tc, i) => (
                  <div key={i} className="mt-2 rounded-md border border-gray-100 p-2 font-mono text-xs">
                    <p>Input: {tc.input}</p>
                    <p>Output: {tc.expectedOutput}</p>
                  </div>
                ))}
              </div>
            )}
            {currentQuestion?.expectedTimeComplexity && (
              <p className="text-xs text-gray-500">
                Expected: Time {currentQuestion.expectedTimeComplexity}, Space{' '}
                {currentQuestion.expectedSpaceComplexity}
              </p>
            )}
            {!showFeedback && currentQuestion && currentQuestion.hints.length > 0 && (
              <div className="rounded-md bg-blue-50 p-3 text-blue-800">
                <p className="font-medium">Hints</p>
                <ul className="mt-1 list-inside list-disc">
                  {currentQuestion.hints.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {!showFeedback ? (
            <>
              <div className="flex items-center gap-2">
                <Label className="shrink-0">Language</Label>
                <select
                  className="flex h-9 flex-1 rounded-md border border-gray-300 bg-white px-3 text-sm"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as CodingLanguage)}
                  disabled={isSubmitted || submitMutation.isPending}
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <CodeEditor
                language={language}
                value={code}
                onChange={setCode}
                onReset={handleReset}
                readOnly={isSubmitted || submitMutation.isPending}
              />
              <div className="space-y-2">
                <Label>Explanation (optional)</Label>
                <Textarea
                  rows={2}
                  placeholder="Briefly explain your approach..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  disabled={isSubmitted || submitMutation.isPending}
                />
              </div>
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
                  disabled={!code.trim() || isSubmitted || submitMutation.isPending}
                >
                  {submitMutation.isPending ? 'Evaluating...' : 'Submit Code'}
                </Button>
                <Button
                  variant="outline"
                  disabled={currentIndex >= assessment.questions.length - 1}
                  onClick={() => goToQuestion(currentIndex + 1)}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-green-700">
                  Score: {displayResult.aiScore ?? 0}/10
                </CardTitle>
                <CardDescription>{displayResult.feedback}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded bg-gray-50 p-2">
                    Correctness: {displayResult.correctness}/10
                  </div>
                  <div className="rounded bg-gray-50 p-2">
                    Optimization: {displayResult.optimizationScore}/10
                  </div>
                  <div className="rounded bg-gray-50 p-2">
                    Time: {displayResult.timeComplexityScore}/10
                  </div>
                  <div className="rounded bg-gray-50 p-2">
                    Space: {displayResult.spaceComplexityScore}/10
                  </div>
                </div>
                {displayResult.complexityAnalysis && (
                  <p className="text-gray-600">{displayResult.complexityAnalysis}</p>
                )}
                {displayResult.testCaseResults && displayResult.testCaseResults.length > 0 && (
                  <div>
                    <p className="font-medium">Test Cases</p>
                    {displayResult.testCaseResults.map((tc) => (
                      <p
                        key={tc.testCaseIndex}
                        className={tc.passed ? 'text-green-700' : 'text-red-700'}
                      >
                        {tc.isHidden ? 'Hidden' : 'Visible'} #{tc.testCaseIndex + 1}:{' '}
                        {tc.passed ? 'Passed' : 'Failed'} — {tc.reason}
                      </p>
                    ))}
                  </div>
                )}
                {displayResult.alternativeApproach && (
                  <div className="rounded border p-2">
                    <p className="font-medium">Alternative Approach</p>
                    <p className="text-gray-600">{displayResult.alternativeApproach}</p>
                  </div>
                )}
                {displayResult.industryBestPractice && (
                  <div className="rounded border p-2">
                    <p className="font-medium">Best Practice</p>
                    <p className="text-gray-600">{displayResult.industryBestPractice}</p>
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
                      if (currentIndex < assessment.questions.length - 1) {
                        goToQuestion(currentIndex + 1);
                      } else {
                        navigate(`/coding/assessment/${id}/result`);
                      }
                    }}
                  >
                    {currentIndex < assessment.questions.length - 1
                      ? 'Next Problem'
                      : 'View Results'}{' '}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
