/**
 * Server-only Azure AI Speech TTS client (Taiwan Mandarin neural voices).
 * NEVER import this module from client components.
 */

export interface AzureSpeechConfig {
  key: string;
  region: string;
  voice: string;
}

const DEFAULT_VOICE = 'zh-TW-HsiaoChenNeural';

export const ALLOWED_AZURE_VOICES = [
  'zh-TW-HsiaoChenNeural',
  'zh-TW-YunJheNeural',
] as const;

export type AllowedAzureVoice = (typeof ALLOWED_AZURE_VOICES)[number];

export function getAzureSpeechConfig(): AzureSpeechConfig | null {
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const region = process.env.AZURE_SPEECH_REGION?.trim();
  const voice = process.env.AZURE_SPEECH_VOICE?.trim() || DEFAULT_VOICE;

  if (!key || !region || key.includes('YOUR_') || region.includes('YOUR_')) {
    return null;
  }
  return { key, region, voice };
}

export function isAzureSpeechConfigured(): boolean {
  return getAzureSpeechConfig() !== null;
}

/** Escapes XML special characters to prevent SSML injection. */
export function escapeSsmlText(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function buildAzureSsml(
  text: string,
  voice: string,
  rate: number = 1
): string {
  const safeVoice = escapeSsmlText(voice);
  const safeText = escapeSsmlText(text.trim());
  const clampedRate = Math.min(1.5, Math.max(0.5, rate));
  const ratePercent = Math.round((clampedRate - 1) * 100);
  const rateAttr = ratePercent >= 0 ? `+${ratePercent}%` : `${ratePercent}%`;

  return [
    `<speak version='1.0' xml:lang='zh-TW'>`,
    `<voice xml:lang='zh-TW' name='${safeVoice}'>`,
    `<prosody rate='${rateAttr}'>${safeText}</prosody>`,
    `</voice>`,
    `</speak>`,
  ].join('');
}

export async function synthesizeWithAzureSpeech(
  text: string,
  rate: number = 1,
  configOverride?: AzureSpeechConfig,
  voiceOverride?: AllowedAzureVoice
): Promise<Uint8Array> {
  const cfg = configOverride ?? getAzureSpeechConfig();
  if (!cfg) {
    throw new Error('Azure AI Speech is not configured');
  }

  const endpoint = `https://${cfg.region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const ssml = buildAzureSsml(text, voiceOverride ?? cfg.voice, rate);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': cfg.key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'hanshroom-app',
    },
    body: ssml,
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Azure Speech synthesis failed (status ${res.status})`);
  }

  return new Uint8Array(await res.arrayBuffer());
}
