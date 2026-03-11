'use client';

import { useRef, useCallback } from 'react';
import { COLORS } from '../constants/theme';

interface FlashCardProps {
  frontText: string;
  backText: string;
  isFlipped: boolean;
  onFlip: () => void;
  audioUrl?: string;
}

export default function FlashCard({
  frontText,
  backText,
  isFlipped,
  onFlip,
  audioUrl,
}: FlashCardProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAudio = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation(); // prevent triggering flip
      if (!audioUrl) return;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.play().catch(() => {
        // silently handle autoplay restrictions
      });
    },
    [audioUrl],
  );

  return (
    <div
      className="flip-card w-full max-w-md mx-auto cursor-pointer select-none"
      style={{ height: 280 }}
      onClick={onFlip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onFlip();
        }
      }}
      aria-label={isFlipped ? 'Showing answer. Click to flip back.' : 'Showing question. Click to reveal answer.'}
    >
      <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
        {/* ---- Front (Portuguese) ---- */}
        <div
          className="flip-card-front rounded-2xl shadow-lg p-8 flex-col gap-4"
          style={{
            backgroundColor: COLORS.surface,
            border: `2px solid ${COLORS.border}`,
          }}
        >
          <p
            className="text-2xl font-bold text-center leading-snug"
            style={{ color: COLORS.textPrimary }}
          >
            {frontText}
          </p>

          {audioUrl && (
            <button
              type="button"
              onClick={playAudio}
              className="mt-4 inline-flex items-center justify-center w-12 h-12 rounded-full transition-colors hover:opacity-80 cursor-pointer"
              style={{ backgroundColor: COLORS.primary + '14' }}
              aria-label="Play pronunciation audio"
            >
              <svg
                className="w-6 h-6"
                style={{ color: COLORS.primary }}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8.14v7.72A4.49 4.49 0 0016.5 12zM14 3.23v2.06a6.51 6.51 0 010 13.42v2.06A8.51 8.51 0 0014 3.23z" />
              </svg>
            </button>
          )}

          <span
            className="absolute bottom-4 text-[11px] font-medium"
            style={{ color: COLORS.textTertiary }}
          >
            Tap to flip
          </span>
        </div>

        {/* ---- Back (Spanish translation) ---- */}
        <div
          className="flip-card-back rounded-2xl shadow-lg p-8 flex-col gap-4"
          style={{
            backgroundColor: COLORS.primaryLight + '18',
            border: `2px solid ${COLORS.primary}40`,
          }}
        >
          <span
            className="absolute top-4 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: COLORS.primary }}
          >
            Translation
          </span>

          <p
            className="text-2xl font-bold text-center leading-snug"
            style={{ color: COLORS.textPrimary }}
          >
            {backText}
          </p>

          <span
            className="absolute bottom-4 text-[11px] font-medium"
            style={{ color: COLORS.textTertiary }}
          >
            Tap to flip back
          </span>
        </div>
      </div>
    </div>
  );
}
