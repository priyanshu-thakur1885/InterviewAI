import type { TranscriptEntry } from '../../types/voice.types';

export function createTranscriptEntry(
  role: 'interviewer' | 'candidate',
  text: string
): TranscriptEntry {
  return {
    role,
    text,
    timestamp: new Date().toISOString(),
  };
}

export function appendToTranscript(
  transcript: TranscriptEntry[],
  entry: TranscriptEntry
): TranscriptEntry[] {
  return [...transcript, entry];
}

export function buildConversationHistory(transcript: TranscriptEntry[]): string {
  return transcript
    .map((e) => `${e.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${e.text}`)
    .join('\n');
}

export function calculateAverageAnswerLength(transcript: TranscriptEntry[]): number {
  const answers = transcript.filter((e) => e.role === 'candidate');
  if (answers.length === 0) return 0;
  const totalWords = answers.reduce((sum, a) => sum + a.text.split(/\s+/).filter(Boolean).length, 0);
  return Math.round(totalWords / answers.length);
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}
