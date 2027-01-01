'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface AudioPlayButtonProps {
  audioUrl?: string | null;
  /** Optional Traditional Chinese text spoken via Web Speech API (zh-TW) when audioUrl is absent or fails. */
  fallbackText?: string | null;
  /** Disable global 'R' shortcut on secondary/inline example sentence buttons. */
  enableShortcut?: boolean;
  /** Render a compact icon-only play button for inline example sentences. */
  compact?: boolean;
  playLabel: string;
  slowLabel: string;
  unavailableLabel: string;
}

function pickTaiwanMandarinVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  const lower = (s: string) => s.toLowerCase();
  return (
    voices.find((v) => lower(v.lang) === 'zh-tw') ??
    voices.find((v) => lower(v.lang).startsWith('zh-hant')) ??
    voices.find((v) => lower(v.lang).startsWith('zh-hk')) ??
    voices.find((v) => lower(v.lang).startsWith('zh'))
  );
}

const VOICE_CYCLE = [
  { id: 'zh-TW-HsiaoChenNeural', kind: 'azure' as const, label: 'HsiaoChen' },
  { id: 'zh-TW-YunJheNeural', kind: 'azure' as const, label: 'YunJhe' },
  { id: 'fallback', kind: 'speech' as const, label: 'Device' },
] as const;

export function AudioPlayButton({
  audioUrl,
  fallbackText,
  enableShortcut = true,
  compact = false,
  playLabel,
  slowLabel,
  unavailableLabel,
}: AudioPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const requestSeqRef = useRef(0);
  const voiceStepRef = useRef(0);
  const [slow, setSlow] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lastVoiceLabel, setLastVoiceLabel] = useState<string | null>(null);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== 'undefined' && 'speechSynthesis' in window
    );
    const cache = blobCacheRef.current;
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      for (const objUrl of cache.values()) {
        URL.revokeObjectURL(objUrl);
      }
      cache.clear();
    };
  }, []);

  const trimmedText = fallbackText?.trim() ?? '';
  const hasAzureFallback = Boolean(trimmedText);
  const canUseSpeech = Boolean(trimmedText && speechSupported && !speechError);
  const canPlay = Boolean(audioUrl && !audioError) || hasAzureFallback || canUseSpeech;

  useEffect(() => {
    setAudioError(false);
    voiceStepRef.current = 0;
    setLastVoiceLabel(null);
  }, [audioUrl, trimmedText]);

  const playSpeech = useCallback(
    (rate: number) => {
      if (!trimmedText || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechError(true);
        return;
      }
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(trimmedText);
        utterance.lang = 'zh-TW';
        utterance.rate = rate;
        const voice = pickTaiwanMandarinVoice(synth.getVoices());
        if (voice) {
          utterance.voice = voice;
        }
        utterance.onstart = () => setPlaying(true);
        utterance.onend = () => setPlaying(false);
        utterance.onerror = () => {
          setPlaying(false);
          setSpeechError(true);
        };
        setSpeechError(false);
        setPlaying(true);
        synth.speak(utterance);
      } catch {
        setPlaying(false);
        setSpeechError(true);
      }
    },
    [trimmedText]
  );

  const play = useCallback(
    async (rate: number, advanceVoice: boolean = true) => {
      const seq = ++requestSeqRef.current;
      const el = audioRef.current;

      // Explicit static MP3 takes priority when provided
      if (audioUrl && el) {
        try {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
          }
          setAudioError(false);
          if (el.src !== audioUrl) el.src = audioUrl;
          el.playbackRate = rate;
          if (el.readyState >= 1) el.currentTime = 0;
          await el.play();
          setPlaying(true);
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setAudioError(true);
          setPlaying(false);
        }
      }

      if (!trimmedText) return;

      // Cycle: HsiaoChen (Azure) -> YunJhe (Azure) -> Device fallback -> HsiaoChen
      const stepIdx = voiceStepRef.current % VOICE_CYCLE.length;
      const selectedVoice = VOICE_CYCLE[stepIdx]!;
      if (advanceVoice) {
        voiceStepRef.current = (stepIdx + 1) % VOICE_CYCLE.length;
      }

      if (selectedVoice.kind === 'speech') {
        if (el) el.pause();
        if (canUseSpeech) {
          setLastVoiceLabel(selectedVoice.label);
          playSpeech(rate);
        }
        return;
      }

      const targetUrl = `/api/v1/audio/tts?text=${encodeURIComponent(trimmedText)}&rate=${rate === 0.8 ? '0.8' : '1'}&voice=${selectedVoice.id}`;

      if (el) {
        try {
          let srcToPlay = blobCacheRef.current.get(targetUrl);
          if (!srcToPlay) {
            const res = await fetch(targetUrl);
            if (!res.ok) {
              throw new Error(`TTS HTTP ${res.status}`);
            }
            const blob = await res.blob();
            if (seq !== requestSeqRef.current) return;
            srcToPlay = URL.createObjectURL(blob);
            blobCacheRef.current.set(targetUrl, srcToPlay);
          }

          if (seq !== requestSeqRef.current) return;
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
          }

          setAudioError(false);
          setLastVoiceLabel(selectedVoice.label);
          if (el.src !== srcToPlay) {
            el.src = srcToPlay;
          }
          el.playbackRate = 1;
          if (el.readyState >= 1) {
            el.currentTime = 0;
          }
          await el.play();
          setPlaying(true);
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          setAudioError(true);
          setPlaying(false);
        }
      }

      if (seq === requestSeqRef.current && canUseSpeech) {
        setLastVoiceLabel('Device');
        playSpeech(rate);
      }
    },
    [audioUrl, trimmedText, canUseSpeech, playSpeech]
  );

  useEffect(() => {
    if (!enableShortcut || !canPlay) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'r' &&
        !['INPUT', 'TEXTAREA'].includes(
          (document.activeElement?.tagName ?? '').toUpperCase()
        )
      ) {
        void play(slow ? 0.8 : 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableShortcut, canPlay, play, slow]);

  if (!canPlay) {
    if (compact) return null;
    return (
      <span
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dashed border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 px-4 text-xs font-medium text-[var(--text-muted)]"
        aria-live="polite"
      >
        <VolumeX className="h-4 w-4" aria-hidden />
        {unavailableLabel}
      </span>
    );
  }

  if (compact) {
    return (
      <span className="inline-flex shrink-0">
        <audio
          ref={audioRef}
          preload="none"
          onEnded={() => setPlaying(false)}
        />
        <button
          type="button"
          onClick={() => void play(slow ? 0.8 : 1)}
          aria-label={playLabel}
          title={lastVoiceLabel ?? undefined}
          className="press-spring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--accent-primary)] shadow-sm transition-colors hover:bg-[var(--pastel-lavender)] dark:bg-white/10"
        >
          <Volume2
            className={`h-4 w-4 ${playing ? 'animate-pulse' : ''}`}
            aria-hidden
          />
        </button>
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => setPlaying(false)}
      />
      <Button
        type="button"
        variant="secondary"
        onClick={() => void play(slow ? 0.8 : 1)}
        aria-label={playLabel}
        title={lastVoiceLabel ?? undefined}
      >
        <Volume2
          className={`h-4 w-4 ${playing ? 'text-[var(--accent-primary)] animate-pulse' : ''}`}
          aria-hidden
        />
        <span>{playLabel}</span>
        {lastVoiceLabel && (
          <span className="rounded-full bg-white/75 px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] dark:bg-white/10">
            {lastVoiceLabel}
          </span>
        )}
      </Button>
      <Button
        type="button"
        variant={slow ? 'default' : 'outline'}
        size="sm"
        onClick={() => {
          const next = !slow;
          setSlow(next);
          void play(next ? 0.8 : 1, false);
        }}
        aria-pressed={slow}
      >
        {slowLabel}
      </Button>
    </div>
  );
}
