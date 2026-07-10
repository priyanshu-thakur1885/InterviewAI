import type { VoiceNextAction, VoiceSessionStatus } from '../../types/voice.types';

export const MAX_VOICE_QUESTIONS = 8;
export const MIN_VOICE_QUESTIONS = 4;

export function canTransition(
  _current: VoiceSessionStatus,
  next: VoiceSessionStatus
): boolean {
  const valid: VoiceSessionStatus[] = [
    'WAITING',
    'LISTENING',
    'THINKING',
    'SPEAKING',
    'EVALUATING',
    'COMPLETED',
  ];
  return valid.includes(next);
}

export function resolveNextAction(
  nextAction: VoiceNextAction,
  answeredCount: number
): VoiceNextAction {
  if (answeredCount >= MAX_VOICE_QUESTIONS) {
    return 'end_interview';
  }
  if (nextAction === 'end_interview' && answeredCount < MIN_VOICE_QUESTIONS) {
    return 'next_question';
  }
  return nextAction;
}

export function shouldCompleteInterview(
  nextAction: VoiceNextAction,
  answeredCount: number
): boolean {
  const resolved = resolveNextAction(nextAction, answeredCount);
  return resolved === 'end_interview' || answeredCount >= MAX_VOICE_QUESTIONS;
}

export function mapQuestionType(nextAction: VoiceNextAction): string {
  switch (nextAction) {
    case 'follow_up_easier':
    case 'follow_up_harder':
      return 'follow_up';
    case 'clarification':
      return 'clarification';
    default:
      return 'next_question';
  }
}

export function isFollowUp(nextAction: VoiceNextAction): boolean {
  return (
    nextAction === 'follow_up_easier' ||
    nextAction === 'follow_up_harder' ||
    nextAction === 'clarification'
  );
}
