'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '../../../../store/useAppStore';
import { useSRS } from '../../../../hooks/useSRS';
import type { VocabularyCard } from '../../../../types';

export default function LibraryPage() {
  const router = useRouter();
  const { searchLibrary, addToDeck } = useSRS();

  const libraryCards = useAppStore((s) => s.libraryCards);
  const userDeckCards = useAppStore((s) => s.userDeckCards);

  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [addingCardId, setAddingCardId] = useState<string | null>(null);

  // Track which card_ids are already in the user's deck
  const deckCardIds = new Set(userDeckCards.map((dc) => dc.card_id));

  // Debounce timer ref
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initial load
  useEffect(() => {
    setIsLoading(true);
    searchLibrary().finally(() => setIsLoading(false));
  }, [searchLibrary]);

  // Debounced search on query change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setIsLoading(true);
      searchLibrary(searchQuery || undefined).finally(() => setIsLoading(false));
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery, searchLibrary]);

  const handleAddToDeck = useCallback(
    async (cardId: string) => {
      if (addingCardId) return;
      setAddingCardId(cardId);
      try {
        await addToDeck(cardId);
      } catch (err) {
        console.error('Failed to add card to deck:', err);
      } finally {
        setAddingCardId(null);
      }
    },
    [addToDeck, addingCardId],
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => router.push('/flashcards')}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#F3F4F6' }}
            aria-label="Back to flashcards"
          >
            <svg className="w-5 h-5" style={{ color: '#374151' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold" style={{ color: '#1A1A2E' }}>
            Card Library
          </h1>
        </div>

        {/* Search input */}
        <div className="relative mb-5">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
            style={{ color: '#9CA3AF' }}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            placeholder="Search cards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              color: '#1A1A2E',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#2D9CDB';
              e.currentTarget.style.boxShadow = '0 0 0 2px #2D9CDB30';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#E5E7EB';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <div
              className="w-7 h-7 border-3 rounded-full animate-spin"
              style={{ borderColor: '#E85D2640', borderTopColor: '#E85D26' }}
            />
          </div>
        )}

        {/* Empty state */}
        {!isLoading && libraryCards.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm" style={{ color: '#6B7280' }}>
              {searchQuery ? 'No cards found matching your search.' : 'The library is empty.'}
            </p>
          </div>
        )}

        {/* Card list */}
        {!isLoading && libraryCards.length > 0 && (
          <div className="grid gap-3">
            {libraryCards.map((card: VocabularyCard) => {
              const isInDeck = deckCardIds.has(card.id);
              const isAdding = addingCardId === card.id;

              return (
                <div
                  key={card.id}
                  className="rounded-xl p-4 flex items-start gap-3"
                  style={{
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>
                      {card.front_text}
                    </p>
                    <p className="text-sm mt-0.5" style={{ color: '#6B7280' }}>
                      {card.back_text}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[11px]" style={{ color: '#9CA3AF' }}>
                        Used by {card.usage_count} {card.usage_count === 1 ? 'learner' : 'learners'}
                      </span>
                      {card.tags.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {card.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                              style={{ backgroundColor: '#2D9CDB14', color: '#2D9CDB' }}
                            >
                              {tag}
                            </span>
                          ))}
                          {card.tags.length > 3 && (
                            <span className="text-[10px]" style={{ color: '#9CA3AF' }}>
                              +{card.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Add to Deck / Already in Deck */}
                  {isInDeck ? (
                    <div
                      className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: '#27AE6018' }}
                      title="Already in your deck"
                    >
                      <svg className="w-5 h-5" style={{ color: '#27AE60' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToDeck(card.id)}
                      disabled={isAdding}
                      className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:opacity-80 disabled:opacity-50"
                      style={{ backgroundColor: '#E85D2614' }}
                      title="Add to deck"
                    >
                      {isAdding ? (
                        <div
                          className="w-4 h-4 border-2 rounded-full animate-spin"
                          style={{ borderColor: '#E85D2640', borderTopColor: '#E85D26' }}
                        />
                      ) : (
                        <svg className="w-5 h-5" style={{ color: '#E85D26' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
