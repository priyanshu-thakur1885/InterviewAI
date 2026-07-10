import { Response, NextFunction } from 'express';
import * as voiceService from '../services/voice/voice.service';
import { sendSuccess } from '../utils/response';
import { getParamId } from '../utils/params';
import { AuthenticatedRequest } from '../types';

export async function start(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await voiceService.startInterview(req.user!.userId, req.body);
    sendSuccess(res, 'Voice interview started', result, 201);
  } catch (error) {
    next(error);
  }
}

export async function answer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await voiceService.submitAnswer(req.user!.userId, req.body);
    sendSuccess(res, 'Answer evaluated successfully', result);
  } catch (error) {
    next(error);
  }
}

export async function end(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await voiceService.endInterview(req.user!.userId, req.body);
    sendSuccess(res, 'Voice interview ended', result);
  } catch (error) {
    next(error);
  }
}

export async function history(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [items, stats] = await Promise.all([
      voiceService.getVoiceHistory(req.user!.userId),
      voiceService.getVoiceStatistics(req.user!.userId),
    ]);
    sendSuccess(res, 'Voice interview history retrieved', { items, stats });
  } catch (error) {
    next(error);
  }
}

export async function getLiveKitToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const config = await voiceService.getLiveKitToken(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'LiveKit token generated', config);
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const interview = await voiceService.getVoiceInterview(
      req.user!.userId,
      getParamId(req)
    );
    sendSuccess(res, 'Voice interview retrieved', interview);
  } catch (error) {
    next(error);
  }
}
