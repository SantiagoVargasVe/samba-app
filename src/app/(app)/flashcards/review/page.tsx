'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../../../store/useAppStore';
import { useSRS } from '../../../../hooks/useSRS';
import FlashCard from '../../../../components/FlashCard';
import { predictIntervals, formatInterval } from '../../../../lib/srs';
import { getTtsAudioUrl } from '../../../../api/srs';
import type { SrsRating } from '../../../../types';

export default function ReviewPage() {
  const router = useRouter();
  const { loadDueCards, submitReview } = useSRS();

  const currentReviewSession = useAppStore((s) => s.currentReviewSession);
  const reviewSessionIndex = useAppStore((s) => s.reviewSessionIndex);

  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [cardsReviewed, setCardsReviewed] = useState(0);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Timer for current card
  const cardStartTimeRef = useRef<number>(Date.now());

  // Load due cards on mount
  useEffect(() => {
    loadDueCards().then(() => setDataLoaded(true));
  }, [loadDueCards]);

  // Redirect if no cards available after data loads
  useEffect(() => {
    if (dataLoaded && currentReviewSession.length === 0) {
      router.replace('/flashcards');
    }
  }, [dataLoaded, currentReviewSession.length, router]);

  // Reset card timer when advancing to next card
  useEffect(() => {
    cardStartTimeRef.current = Date.now();
    setIsFlipped(false);
  }, [reviewSessionIndex]);

  // Detect session completion
  useEffect(() => {
    if (
      dataLoaded &&
      currentReviewSession.length > 0 &&
      reviewSessionIndex >= currentReviewSession.length
    ) {
      setSessionComplete(true);
    }
  }, [reviewSessionIndex, currentReviewSession.length, dataLoaded]);

  const currentCard = currentReviewSession[reviewSessionIndex] ?? null;

  const predictions = currentCard
    ? predictIntervals({
        ease_factor: currentCard.deckCard.ease_factor,
        interval_days: currentCard.deckCard.interval_days,
        repetitions: currentCard.deckCard.repetitions,
        lapses: currentCard.deckCard.lapses,
      })
    : null;

  const handleRate = useCallback(
    async (rating: SrsRating) => {
      if (!currentCard || isSubmitting) return;
      setIsSubmitting(true);

      const durationMs = Date.now() - cardStartTimeRef.current;
      setTotalTimeMs((prev) => prev + durationMs);
      setCardsReviewed((prev) => prev + 1);

      try {
        await submitReview(currentCard.deckCard, rating, durationMs);
      } catch (err) {
        console.error('Failed to submit review:', err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [currentCard, isSubmitting, submitReview],
  );

  const totalCards = currentReviewSession.length;
  const progressPct = totalCards > 0 ? (reviewSessionIndex / totalCards) * 100 : 0;

  function formatTime(ms: number): string {
    const totalSec = Math.round(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    if (min === 0) return `${sec}s`;
    return `${min}m ${sec}s`;
  }

  const ttsEnabled = process.env.NEXT_PUBLIC_ENABLE_TTS === 'true';
  const audioUrl =
    ttsEnabled && currentCard?.card.tts_audio_path && currentCard.card.tts_status === 'ready'
      ? getTtsAudioUrl(currentCard.card.tts_audio_path)
      : undefined;

  // Loading state
  if (!dataLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FAFAFA' }}>
        <div className="text-center">
          <div
            className="w-8 h-8 border-3 rounded-full animate-spin mx-auto mb-3"
            style={{ borderColor: '#E85D2640', borderTopColor: '#E85D26' }}
          />
          <p className="text-sm" style={{ color: '#6B7280' }}>
            Loading cards...
          </p>
        </div>
      </div>
    );
  }

  // Session Complete screen
  if (sessionComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FAFAFA' }}>
        <div
          className="max-w-sm w-full mx-4 rounded-2xl p-8 text-center"
          style={{ backgroundColor: '#FFFFFF', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
        >
          {/* Checkmark icon */}
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ backgroundColor: '#27AE6018' }}
          >
            <svg className="w-8 h-8" style={{ color: '#27AE60' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>

          <h2 className="text-xl font-bold mb-1" style={{ color: '#1A1A2E' }}>
            Session Complete!
          </h2>
          <p className="text-sm mb-6" style={{ color: '#6B7280' }}>
            Great work reviewing your flashcards.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: '#FAFAFA' }}
            >
              <p className="text-2xl font-bold" style={{ color: '#E85D26' }}>
                {cardsReviewed}
              </p>
              <p className="text-xs mt-1" style={{ color: '#6B7280' }}>
                Cards Reviewed
              </p>
            </div>
            <div
              className="rounded-xl p-4"
              style={{ backgroundColor: '#FAFAFA' }}
            >
              <p className="text-2xl font-bold" style={{ color: '#2D9CDB' }}>
                {formatTime(totalTimeMs)}
              </p>
              <p className="text-xs mt-1" style={{ color: '#6B7280' }}>
                Time Spent
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push('/flashcards')}
            className="w-full py-3 rounded-xl text-white font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: '#E85D26' }}
          >
            Back to Deck
          </button>
        </div>
      </div>
    );
  }

  // No card fallback (shouldn't normally reach here)
  if (!currentCard) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FAFAFA' }}>
      {/* Top bar */}
      <div className="px-4 pt-4 pb-2">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => router.push('/flashcards')}
              className="text-sm font-medium flex items-center gap-1"
              style={{ color: '#6B7280' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
              Exit
            </button>
            <span className="text-sm font-semibold" style={{ color: '#1A1A2E' }}>
              {reviewSessionIndex + 1} / {totalCards}
            </span>
          </div>
          {/* Progress bar */}
          <div className="w-full h-2 rounded-full" style={{ backgroundColor: '#E5E7EB' }}>
            <div
              className="h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: '#E85D26' }}
            />
          </div>
        </div>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <FlashCard
          frontText={currentCard.card.front_text}
          backText={currentCard.card.back_text}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped((f) => !f)}
          audioUrl={audioUrl}
        />

        {/* Tap hint when not flipped */}
        {!isFlipped && (
          <p className="text-xs mt-4" style={{ color: '#9CA3AF' }}>
            Tap the card to reveal the answer
          </p>
        )}
      </div>

      {/* Rating buttons (only visible when flipped) */}
      {isFlipped && predictions && (
        <div className="px-4 pb-6 pt-2">
          <div className="max-w-md mx-auto">
            <p className="text-xs text-center mb-3 font-medium" style={{ color: '#6B7280' }}>
              How well did you know it?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {/* Again */}
              <button
                onClick={() => handleRate(1)}
                disabled={isSubmitting}
                className="flex flex-col items-center py-3 px-1 rounded-xl font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#EB575718', color: '#EB5757' }}
              >
                <span>Again</span>
                <span className="text-[10px] mt-1 font-normal opacity-80">
                  {predictions[1]}
                </span>
              </button>
              {/* Hard */}
              <button
                onClick={() => handleRate(2)}
                disabled={isSubmitting}
                className="flex flex-col items-center py-3 px-1 rounded-xl font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#F2994A18', color: '#F2994A' }}
              >
                <span>Hard</span>
                <span className="text-[10px] mt-1 font-normal opacity-80">
                  {predictions[2]}
                </span>
              </button>
              {/* Good */}
              <button
                onClick={() => handleRate(3)}
                disabled={isSubmitting}
                className="flex flex-col items-center py-3 px-1 rounded-xl font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#2D9CDB18', color: '#2D9CDB' }}
              >
                <span>Good</span>
                <span className="text-[10px] mt-1 font-normal opacity-80">
                  {predictions[3]}
                </span>
              </button>
              {/* Easy */}
              <button
                onClick={() => handleRate(4)}
                disabled={isSubmitting}
                className="flex flex-col items-center py-3 px-1 rounded-xl font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#27AE6018', color: '#27AE60' }}
              >
                <span>Easy</span>
                <span className="text-[10px] mt-1 font-normal opacity-80">
                  {predictions[4]}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
