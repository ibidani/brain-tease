'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { COPY } from '@/lib/demo/copy';
import { PlayTriangleIcon } from './icons';

export interface VideoGateProps {
  isPaused: boolean;
  onDone: () => void;
}

export function VideoGate({ isPaused, onDone }: VideoGateProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [needsPlayOverlay, setNeedsPlayOverlay] = useState(false);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || isPausedRef.current) return;
    try {
      const playResult = video.play();
      if (playResult && typeof playResult.then === 'function') {
        void playResult
          .then(() => setNeedsPlayOverlay(false))
          .catch(() => setNeedsPlayOverlay(true));
      } else {
        setNeedsPlayOverlay(false);
      }
    } catch {
      setNeedsPlayOverlay(true);
    }
  }, []);

  // Auto-attempt playback on mount; if rejected, show a centered play overlay.
  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current;
    if (!video) return;
    if (isPausedRef.current) {
      setNeedsPlayOverlay(true);
      return;
    }
    try {
      const playResult = video.play();
      if (playResult && typeof playResult.then === 'function') {
        void playResult
          .then(() => {
            if (!cancelled) setNeedsPlayOverlay(false);
          })
          .catch(() => {
            if (!cancelled) setNeedsPlayOverlay(true);
          });
      }
    } catch {
      setNeedsPlayOverlay(true);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  // Pause playback whenever the training session becomes paused.
  useEffect(() => {
    if (isPaused) {
      try {
        videoRef.current?.pause();
      } catch {
        // Ignore media errors.
      }
    }
  }, [isPaused]);

  return (
    <div className="flex h-full w-full items-center justify-center p-2 min-[901px]:p-4">
      <div
        className="relative aspect-video w-full max-w-[960px] overflow-hidden rounded-[16px] bg-black shadow-[0_18px_50px_rgba(10,4,40,0.45)]"
        style={{
          maxWidth: 'min(960px, max(320px, calc((100dvh - 170px) * 1.7778)))',
        }}
      >
        <video
          ref={videoRef}
          data-testid="promo-video"
          controls
          playsInline
          preload="metadata"
          onEnded={onDone}
          className="block h-full w-full rounded-[16px] bg-black object-contain"
        >
          <source
            src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/media/demo-promo.webm`}
            type="video/webm"
          />
        </video>

        {needsPlayOverlay ? (
          <button
            type="button"
            aria-label={COPY.video.playCta}
            onClick={attemptPlay}
            className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-[#0A081E]/55 p-4"
          >
            <span className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-white/95 px-5 py-3 text-base font-extrabold text-[#1B0B5E] shadow-[0_10px_30px_rgba(8,4,32,0.45)] transition duration-150 hover:bg-white sm:text-lg">
              <PlayTriangleIcon className="h-5 w-5 shrink-0" />
              <span>{COPY.video.playCta}</span>
            </span>
          </button>
        ) : null}

        <Button
          variant="orange"
          onClick={onDone}
          className="absolute right-3 bottom-3 z-20 min-h-[44px] px-5 text-sm shadow-[0_6px_18px_rgba(8,4,32,0.45)] sm:text-base"
        >
          {COPY.video.skipCta}
        </Button>
      </div>
    </div>
  );
}
