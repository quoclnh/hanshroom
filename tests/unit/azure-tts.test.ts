import { afterEach, describe, expect, it } from 'vitest';
import {
  buildAzureSsml,
  escapeSsmlText,
  isAzureSpeechConfigured,
} from '@/modules/audio/azure-tts';
import { GET as getTts } from '@/app/api/v1/audio/tts/route';

const origKey = process.env.AZURE_SPEECH_KEY;
const origRegion = process.env.AZURE_SPEECH_REGION;

afterEach(() => {
  if (origKey === undefined) delete process.env.AZURE_SPEECH_KEY;
  else process.env.AZURE_SPEECH_KEY = origKey;
  if (origRegion === undefined) delete process.env.AZURE_SPEECH_REGION;
  else process.env.AZURE_SPEECH_REGION = origRegion;
});

describe('Azure AI Speech TTS (Taiwan Mandarin default)', () => {
  it('escapes XML special characters to prevent SSML injection', () => {
    expect(escapeSsmlText(`<a&"b'>`)).toBe('&lt;a&amp;&quot;b&apos;&gt;');
  });

  it('builds valid zh-TW SSML with clamped prosody rate', () => {
    const ssml = buildAzureSsml('你好', 'zh-TW-HsiaoChenNeural', 0.8);
    expect(ssml).toContain("xml:lang='zh-TW'");
    expect(ssml).toContain("name='zh-TW-HsiaoChenNeural'");
    expect(ssml).toContain("rate='-20%'");
    expect(ssml).toContain('>你好</prosody>');

    const clamped = buildAzureSsml('你好', 'zh-TW-HsiaoChenNeural', 5);
    expect(clamped).toContain("rate='+50%'");
  });

  it('fails closed when Azure env vars are missing or placeholders', () => {
    delete process.env.AZURE_SPEECH_KEY;
    delete process.env.AZURE_SPEECH_REGION;
    expect(isAzureSpeechConfigured()).toBe(false);

    process.env.AZURE_SPEECH_KEY = 'YOUR_KEY';
    process.env.AZURE_SPEECH_REGION = 'eastasia';
    expect(isAzureSpeechConfigured()).toBe(false);
  });

  it('rejects empty text and unsupported voices with 400, returns 503 when unconfigured', async () => {
    const bad = await getTts(new Request('http://localhost/api/v1/audio/tts'));
    expect(bad.status).toBe(400);

    const badVoice = await getTts(
      new Request(
        'http://localhost/api/v1/audio/tts?text=%E4%BD%A0%E5%A5%BD&voice=evil-voice'
      )
    );
    expect(badVoice.status).toBe(400);

    delete process.env.AZURE_SPEECH_KEY;
    const unconf = await getTts(
      new Request(
        'http://localhost/api/v1/audio/tts?text=%E4%BD%A0%E5%A5%BD&voice=zh-TW-YunJheNeural'
      )
    );
    expect(unconf.status).toBe(503);
  });
});
