import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useVoiceInterview,
  useSubmitVoiceAnswer,
  useEndVoiceInterview,
} from '@/hooks/useVoiceInterview';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useLiveKitRoom } from '@/hooks/useLiveKitRoom';
import { WaveAnimation } from '@/components/voice/WaveAnimation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowLeft,
  Clock,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  Radio,
} from 'lucide-react';
import type { VoiceFeedback, VoiceQuestion, VoiceSessionStatus } from '@/types/voice-interview';
import { SESSION_STATUS_LABELS } from '@/types/voice-interview';

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function VoiceInterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: interview, refetch } = useVoiceInterview(id!);
  const submitMutation = useSubmitVoiceAnswer();
  const endMutation = useEndVoiceInterview();

  const speech = useSpeechRecognition();
  const tts = useSpeechSynthesis();

  const useLiveKit = interview?.speechConfig?.provider === 'livekit';
  const livekit = useLiveKitRoom({
    enabled: !!interview && useLiveKit,
    interviewId: id ?? '',
    livekitUrl: interview?.speechConfig?.livekitUrl,
    livekitToken: interview?.speechConfig?.livekitToken,
  });

  const [sessionStatus, setSessionStatus] = useState<VoiceSessionStatus>('WAITING');
  const [currentQuestion, setCurrentQuestion] = useState<VoiceQuestion | null>(null);
  const [lastFeedback, setLastFeedback] = useState<VoiceFeedback | null>(null);
  const [currentScore, setCurrentScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const hasSpokenInitial = useRef(false);
  const listenStartRef = useRef<number | null>(null);
  const [liveTranscript, setLiveTranscript] = useState<Array<{ role: string; text: string }>>([]);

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
      navigate(`/voice/interview/${id}/result`, { replace: true });
    }
  }, [interview?.status, id, navigate]);

  useEffect(() => {
    if (interview?.currentQuestion && !currentQuestion) {
      setCurrentQuestion(interview.currentQuestion);
    }
    if (interview?.transcript) {
      setLiveTranscript(
        interview.transcript.map((t) => ({ role: t.role, text: t.text }))
      );
    }
  }, [interview?.id]);

  const speakQuestion = useCallback(
    (q: VoiceQuestion) => {
      if (isMuted) {
        setSessionStatus('LISTENING');
        return;
      }
      setSessionStatus('SPEAKING');
      tts.speak(q.spokenText, () => setSessionStatus('LISTENING'));
    },
    [isMuted, tts]
  );

  useEffect(() => {
    if (currentQuestion && !hasSpokenInitial.current && interview) {
      hasSpokenInitial.current = true;
      speakQuestion(currentQuestion);
    }
  }, [currentQuestion, interview, speakQuestion]);

  useEffect(() => {
    if (speech.isListening) {
      setSessionStatus('LISTENING');
    }
  }, [speech.isListening]);

  const handleStartListening = () => {
    setLastFeedback(null);
    listenStartRef.current = Date.now();
    speech.resetTranscript();
    speech.startListening();
    setSessionStatus('LISTENING');
  };

  const handleStopAndSubmit = async () => {
    speech.stopListening();
    const text = speech.fullTranscript.trim();
    if (!text || !interview || !currentQuestion) {
      setError('No speech detected. Please try again.');
      setSessionStatus('LISTENING');
      return;
    }

    setError('');
    setSessionStatus('EVALUATING');
    const durationSeconds = listenStartRef.current
      ? Math.floor((Date.now() - listenStartRef.current) / 1000)
      : undefined;

    try {
      const result = await submitMutation.mutateAsync({
        voiceInterviewId: interview.id,
        questionId: currentQuestion.id,
        transcript: text,
        durationSeconds,
      });

      setLastFeedback(result.feedback);
      setCurrentScore(result.currentScore);
      setLiveTranscript((prev) => [...prev, { role: 'candidate', text }]);

      if (result.isComplete) {
        setSessionStatus('COMPLETED');
        navigate(`/voice/interview/${id}/result`);
        return;
      }

      if (result.nextQuestion) {
        setSessionStatus('THINKING');
        setTimeout(() => {
          setCurrentQuestion(result.nextQuestion);
          setLiveTranscript((prev) => [
            ...prev,
            { role: 'interviewer', text: result.nextQuestion!.spokenText },
          ]);
          speakQuestion(result.nextQuestion!);
        }, 1500);
      }

      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer');
      setSessionStatus('LISTENING');
    }
  };

  const handleEndInterview = async () => {
    tts.stop();
    speech.stopListening();
    try {
      await endMutation.mutateAsync(interview!.id);
      navigate(`/voice/interview/${id}/result`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to end interview');
    }
  };

  const handleRestart = () => {
    tts.stop();
    speech.stopListening();
    speech.resetTranscript();
    setLastFeedback(null);
    setSessionStatus('WAITING');
    hasSpokenInitial.current = false;
    if (currentQuestion) {
      hasSpokenInitial.current = true;
      speakQuestion(currentQuestion);
    }
  };

  useEffect(() => {
    if (livekit.isLiveKit) {
      livekit.setMicrophoneEnabled(!isMuted);
    }
  }, [isMuted, livekit.isLiveKit, livekit.setMicrophoneEnabled]);

  if (!interview) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const progress = interview.maxQuestions
    ? ((liveTranscript.filter((t) => t.role === 'candidate').length / interview.maxQuestions) * 100)
    : 0;

  const waveActive =
    sessionStatus === 'LISTENING' || sessionStatus === 'SPEAKING' || speech.isListening;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/voice/interview"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          {livekit.isLiveKit && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                livekit.status === 'connected'
                  ? 'bg-green-100 text-green-700'
                  : livekit.status === 'error'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
              }`}
              title={livekit.error ?? undefined}
            >
              <Radio className="h-3 w-3" />
              LiveKit {livekit.status}
            </span>
          )}
          <Clock className="h-4 w-4" /> {formatElapsed(elapsed)}
        </div>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-sm">
          <span>{SESSION_STATUS_LABELS[sessionStatus]}</span>
          <span>Score: {currentScore.toFixed(1)}/10</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-200">
          <div className="h-2 rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <Card className="text-center">
        <CardContent className="py-8">
          <WaveAnimation
            active={waveActive}
            color={sessionStatus === 'SPEAKING' ? 'bg-green-500' : 'bg-blue-500'}
          />
          <p className="mt-4 text-lg font-medium capitalize text-gray-700">
            {SESSION_STATUS_LABELS[sessionStatus]}
          </p>
          {currentQuestion && (
            <p className="mt-2 text-sm text-gray-500">
              {currentQuestion.topic} · {currentQuestion.difficulty}
              {currentQuestion.isFollowUp && ' · Follow-up'}
            </p>
          )}
        </CardContent>
      </Card>

      {currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Current Question</CardTitle>
            <CardDescription>{currentQuestion.question}</CardDescription>
          </CardHeader>
        </Card>
      )}

      {lastFeedback && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">
              Score: {lastFeedback.score}/10
            </CardTitle>
            <CardDescription className="text-green-700">{lastFeedback.feedback}</CardDescription>
          </CardHeader>
          {lastFeedback.improvements.length > 0 && (
            <CardContent className="text-sm text-green-800">
              <p className="font-medium">Improve:</p>
              <ul>{lastFeedback.improvements.map((i) => <li key={i}>• {i}</li>)}</ul>
            </CardContent>
          )}
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Live Transcript</CardTitle>
        </CardHeader>
        <CardContent className="max-h-48 space-y-2 overflow-y-auto text-sm">
          {liveTranscript.map((entry, i) => (
            <p key={i} className={entry.role === 'interviewer' ? 'text-blue-700' : 'text-gray-700'}>
              <span className="font-medium capitalize">{entry.role}:</span> {entry.text}
            </p>
          ))}
          {speech.isListening && speech.interimTranscript && (
            <p className="italic text-gray-400">{speech.interimTranscript}...</p>
          )}
        </CardContent>
      </Card>

      {livekit.isLiveKit && livekit.status === 'error' && (
        <div className="flex items-center justify-between rounded-md bg-red-50 p-3 text-sm text-red-600">
          <span>LiveKit connection failed: {livekit.error}</span>
          <Button variant="outline" size="sm" onClick={livekit.reconnect}>
            Reconnect
          </Button>
        </div>
      )}

      {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>}

      {!speech.isSupported && (
        <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
          Speech recognition is not supported in this browser. Use Chrome or Edge for best results.
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {!speech.isListening ? (
          <Button
            size="lg"
            onClick={handleStartListening}
            disabled={submitMutation.isPending || sessionStatus === 'SPEAKING' || sessionStatus === 'EVALUATING'}
          >
            <Mic className="h-5 w-5" /> Start Answering
          </Button>
        ) : (
          <Button size="lg" variant="destructive" onClick={handleStopAndSubmit}>
            <MicOff className="h-5 w-5" /> Stop & Submit
          </Button>
        )}

        <Button variant="outline" onClick={() => setIsMuted((m) => !m)} title="Mute TTS">
          <Volume2 className={`h-4 w-4 ${isMuted ? 'text-red-500' : ''}`} />
          {isMuted ? 'Unmute' : 'Mute'}
        </Button>

        {tts.isSpeaking && !tts.isPaused && (
          <Button variant="outline" onClick={tts.pause}><Pause className="h-4 w-4" /></Button>
        )}
        {tts.isPaused && (
          <Button variant="outline" onClick={tts.resume}><Play className="h-4 w-4" /></Button>
        )}

        <Button variant="outline" onClick={handleRestart}><RotateCcw className="h-4 w-4" /> Restart</Button>
        <Button variant="outline" onClick={handleEndInterview} disabled={endMutation.isPending}>
          <Square className="h-4 w-4" /> End Interview
        </Button>
      </div>
    </div>
  );
}
