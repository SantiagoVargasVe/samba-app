'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../../store/useAppStore';
import { useSRS } from '../../../hooks/useSRS';
import { formatInterval } from '../../../lib/srs';
import type { UserDeckCard, VocabularyCard } from '../../../types';

export default function FlashcardsPage() {
  const router = useRouter();
  const { loadDeck, loadStats, loadDueCards } = useSRS();

  const srsStats = useAppStore((s) => s.srsStats);
  const userDeckCards = useAppStore((s) => s.userDeckCards);
  const dueCards = useAppStore((s) => s.dueCards);
  const cardMap = useAppStore((s) => s.cardMap);

  useEffect(() => {
    loadDeck();
    loadStats();
    loadDueCards();
  }, [loadDeck, loadStats, loadDueCards]);

  const totalCards = srsStats?.total_cards ?? userDeckCards.length;
  const cardsDue = srsStats?.cards_due ?? dueCards.length;
  const retentionRate = srsStats?.retention_rate ?? 0;

  function getVocabCard(deckCard: UserDeckCard): VocabularyCard | undefined {
    return cardMap.get(deckCard.card_id);
  }

  function formatDueDate(dateStr: string): string {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr <= today) return 'Due now';
    const due = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    const diffMs = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays <= 7) return `Due in ${diffDays}d`;
    return `Due ${dateStr}`;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold" style={{ color: '#1A1A2E' }}>
            Flashcards
          </h1>
          <button
            onClick={() => router.push('/flashcards/library')}
            className="text-sm font-medium px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={{ color: '#2D9CDB', backgroundColor: '#2D9CDB14' }}
          >
            Browse Library
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div
            className="rounded-xl p-4 text-center"
            style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <p className="text-3xl font-bold" style={{ color: '#E85D26' }}>
              {cardsDue}
            </p>
            <p className="text-xs font-medium mt-1" style={{ color: '#6B7280' }}>
              Cards Due
            </p>
          </div>
          <div
            className="rounded-xl p-4 text-center"
            style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <p className="text-3xl font-bold" style={{ color: '#2D9CDB' }}>
              {totalCards}
            </p>
            <p className="text-xs font-medium mt-1" style={{ color: '#6B7280' }}>
              Total Cards
            </p>
          </div>
          <div
            className="rounded-xl p-4 text-center"
            style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          >
            <p className="text-3xl font-bold" style={{ color: '#27AE60' }}>
              {retentionRate}%
            </p>
            <p className="text-xs font-medium mt-1" style={{ color: '#6B7280' }}>
              Retention Rate
            </p>
          </div>
        </div>

        {/* Start Review Button */}
        <button
          onClick={() => router.push('/flashcards/review')}
          disabled={cardsDue === 0}
          className="w-full py-3.5 rounded-xl text-white font-semibold text-base transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed mb-6"
          style={{ backgroundColor: '#E85D26' }}
        >
          {cardsDue > 0 ? `Start Review (${cardsDue} cards)` : 'No Cards Due'}
        </button>

        {/* Deck Cards */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3" style={{ color: '#1A1A2E' }}>
            Your Deck
          </h2>
          {userDeckCards.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center"
              style={{ backgroundColor: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <p className="text-sm" style={{ color: '#6B7280' }}>
                No cards in your deck yet.
              </p>
              <button
                onClick={() => router.push('/flashcards/library')}
                className="mt-3 text-sm font-medium"
                style={{ color: '#2D9CDB' }}
              >
                Browse the library to add cards
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              {userDeckCards.map((deckCard) => {
                const vocab = getVocabCard(deckCard);
                return (
                  <div
                    key={deckCard.id}
                    className="rounded-xl p-4 flex items-start justify-between gap-3"
                    style={{
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate" style={{ color: '#1A1A2E' }}>
                        {vocab?.front_text ?? '...'}
                      </p>
                      <p className="text-sm truncate mt-0.5" style={{ color: '#6B7280' }}>
                        {vocab?.back_text ?? '...'}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-medium" style={{ color: deckCard.due_date <= new Date().toISOString().split('T')[0] ? '#E85D26' : '#6B7280' }}>
                        {formatDueDate(deckCard.due_date)}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: '#9CA3AF' }}>
                        {deckCard.interval_days > 0 ? formatInterval(deckCard.interval_days) : 'New'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* FAB: Create Card */}
      <button
        onClick={() => router.push('/flashcards/create')}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white text-2xl font-bold transition-transform hover:scale-105 active:scale-95"
        style={{ backgroundColor: '#E85D26' }}
        aria-label="Create new flashcard"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>
    </div>
  );
}
