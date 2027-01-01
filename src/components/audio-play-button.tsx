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
  const [slow, setSlow] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setSpeechSupported(
      typeof window !== 'undefined' && 'speechSynthesis' in window
    );
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const useFileAudio = Boolean(audioUrl && !audioError);
  const canUseSpeech = Boolean(fallbackText?.trim() && speechSupported && !speechError);
  const canPlay = useFileAudio || canUseSpeech;

  const playSpeech = useCallback(
    (rate: number) => {
      if (!fallbackText?.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechError(true);
        return;
      }
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(fallbackText.trim());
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
    [fallbackText]
  );

  const play = useCallback(
    async (rate: number) => {
      if (useFileAudio && audioRef.current) {
        setAudioError(false);
        audioRef.current.playbackRate = rate;
        try {
          audioRef.current.currentTime = 0;
          await audioRef.current.play();
          setPlaying(true);
          return;
        } catch {
          setAudioError(true);
          setPlaying(false);
        }
      }
      if (canUseSpeech) {
        playSpeech(rate);
      }
    },
    [useFileAudio, canUseSpeech, playSpeech]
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
      <button
        type="button"
        onClick={() => void play(slow ? 0.8 : 1)}
        aria-label={playLabel}
        className="press-spring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--accent-primary)] shadow-sm transition-colors hover:bg-[var(--pastel-lavender)] dark:bg-white/10"
      >
        <Volume2
          className={`h-4 w-4 ${playing ? 'animate-pulse' : ''}`}
          aria-hidden
        />
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="none"
          onEnded={() => setPlaying(false)}
          onError={() => {
            setAudioError(true);
            setPlaying(false);
          }}
        />
      )}
      <Button
        type="button"
        variant="secondary"
        onClick={() => void play(slow ? 0.8 : 1)}
        aria-label={playLabel}
      >
        <Volume2
          className={`h-4 w-4 ${playing ? 'text-[var(--accent-primary)] animate-pulse' : ''}`}
          aria-hidden
        />
        {playLabel}
      </Button>
      <Button
        type="button"
        variant={slow ? 'default' : 'outline'}
        size="sm"
        onClick={() => {
          const next = !slow;
          setSlow(next);
          void play(next ? 0.8 : 1);
        }}
        aria-pressed={slow}
      >
        {slowLabel}
      </Button>
    </div>
  );
}
