import { useCallback, useEffect, useRef, useState } from 'react';
import { Room, RoomEvent, ConnectionState } from 'livekit-client';
import { getLiveKitToken } from '@/services/voice-interview.service';

export type LiveKitConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

interface UseLiveKitRoomOptions {
  enabled: boolean;
  interviewId: string;
  livekitUrl?: string;
  livekitToken?: string;
}

export function useLiveKitRoom({
  enabled,
  interviewId,
  livekitUrl,
  livekitToken,
}: UseLiveKitRoomOptions) {
  const roomRef = useRef<Room | null>(null);
  const [status, setStatus] = useState<LiveKitConnectionStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const refreshToken = useCallback(async () => {
    const config = await getLiveKitToken(interviewId);
    return config.livekitToken;
  }, [interviewId]);

  useEffect(() => {
    if (!enabled || !livekitUrl || !livekitToken) {
      setStatus('idle');
      return;
    }

    let cancelled = false;
    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
    });
    roomRef.current = room;

    const syncStatus = (state: ConnectionState) => {
      if (cancelled) return;
      switch (state) {
        case ConnectionState.Connected:
          setStatus('connected');
          setError(null);
          break;
        case ConnectionState.Connecting:
          setStatus('connecting');
          break;
        case ConnectionState.Reconnecting:
          setStatus('reconnecting');
          break;
        case ConnectionState.Disconnected:
          setStatus('disconnected');
          break;
        default:
          break;
      }
    };

    room.on(RoomEvent.ConnectionStateChanged, syncStatus);
    room.on(RoomEvent.Disconnected, () => {
      if (!cancelled) setStatus('disconnected');
    });

    const connect = async () => {
      setStatus('connecting');
      setError(null);
      try {
        await room.connect(livekitUrl, livekitToken);
        if (cancelled) return;
        await room.localParticipant.setMicrophoneEnabled(true);
        setStatus('connected');
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to connect to LiveKit');
      }
    };

    connect();

    return () => {
      cancelled = true;
      room.off(RoomEvent.ConnectionStateChanged, syncStatus);
      room.disconnect();
      roomRef.current = null;
    };
  }, [enabled, interviewId, livekitUrl, livekitToken]);

  const reconnect = useCallback(async () => {
    const room = roomRef.current;
    if (!enabled || !livekitUrl || !room) return;

    setStatus('connecting');
    setError(null);
    try {
      const token = await refreshToken();
      if (!token) throw new Error('Could not refresh LiveKit token');
      await room.connect(livekitUrl, token);
      await room.localParticipant.setMicrophoneEnabled(true);
      setStatus('connected');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to reconnect');
    }
  }, [enabled, livekitUrl, refreshToken]);

  const setMicrophoneEnabled = useCallback(async (enabled: boolean) => {
    await roomRef.current?.localParticipant.setMicrophoneEnabled(enabled);
  }, []);

  return {
    status,
    error,
    reconnect,
    setMicrophoneEnabled,
    isLiveKit: enabled,
  };
}
