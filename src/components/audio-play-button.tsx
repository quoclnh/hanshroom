'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface AudioPlayButtonProps {
  audioUrl?: string | null;
  playLabel: string;
  slowLabel: string;
  unavailableLabel: string;
}

export function AudioPlayButton({
  audioUrl,
  playLabel,
  slowLabel,
  unavailableLabel,
}: AudioPlayButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);

  const play = async (rate: number) => {
    if (!audioUrl || !audioRef.current) return;
    setError(false);
    audioRef.current.playbackRate = rate;
    try {
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      setError(true);
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!audioUrl) return;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, slow]);

  if (!audioUrl || error) {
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

  return (
    <div className="inline-flex items-center gap-2">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="none"
        onEnded={() => setPlaying(false)}
        onError={() => {
          setError(true);
          setPlaying(false);
        }}
      />
      <Button
        type="button"
        variant="secondary"
        onClick={() => void play(slow ? 0.8 : 1)}
        aria-label={playLabel}
      >
        <Volume2
          className={`h-4 w-4 ${playing ? 'text-[var(--accent-primary)]' : ''}`}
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
