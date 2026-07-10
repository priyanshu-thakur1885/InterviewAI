import { AccessToken } from 'livekit-server-sdk';
import { env } from '../../config/env';
import type { SpeechProviderConfig } from '../../types/voice.types';

export interface SpeechProvider {
  readonly name: 'browser' | 'livekit';
  isAvailable(): boolean;
  getConfig(): SpeechProviderConfig;
}

class BrowserSpeechProvider implements SpeechProvider {
  readonly name = 'browser' as const;

  isAvailable(): boolean {
    return true;
  }

  getConfig(): SpeechProviderConfig {
    return { provider: 'browser' };
  }
}

class LiveKitSpeechProvider implements SpeechProvider {
  readonly name = 'livekit' as const;

  isAvailable(): boolean {
    return !!(env.LIVEKIT_URL && env.LIVEKIT_API_KEY && env.LIVEKIT_API_SECRET);
  }

  getConfig(): SpeechProviderConfig {
    return {
      provider: 'livekit',
      livekitUrl: env.LIVEKIT_URL,
    };
  }
}

let activeProvider: SpeechProvider | null = null;

export function getSpeechProvider(): SpeechProvider {
  if (!activeProvider) {
    const livekit = new LiveKitSpeechProvider();
    activeProvider = livekit.isAvailable() ? livekit : new BrowserSpeechProvider();
  }
  return activeProvider;
}

export async function createLiveKitAccessToken(
  roomName: string,
  participantIdentity: string
): Promise<string> {
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) {
    throw new Error('LiveKit credentials are not configured');
  }

  const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
    identity: participantIdentity,
    ttl: '2h',
  });

  token.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return token.toJwt();
}

export async function getSpeechConfig(
  roomName?: string,
  participantIdentity?: string
): Promise<SpeechProviderConfig> {
  const provider = getSpeechProvider();
  const config = provider.getConfig();

  if (
    config.provider === 'livekit' &&
    roomName &&
    participantIdentity &&
    env.LIVEKIT_API_SECRET
  ) {
    config.livekitToken = await createLiveKitAccessToken(roomName, participantIdentity);
  }

  return config;
}

export function setSpeechProviderForTesting(provider: SpeechProvider): void {
  activeProvider = provider;
}
