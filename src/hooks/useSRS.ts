'use client';

import { useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import * as srsApi from '../api/srs';
import { calculateSrsUpdate, sortDueCards } from '../lib/srs';
import { SrsRating, ReviewCard, VocabularyCard } from '../types';

export function useSRS() {
  const store = useAppStore();

  const loadDeck = useCallback(async () => {
    const { userId } = useAppStore.getState();
    if (!userId) return;

    const deckCards = await srsApi.fetchUserDeck(userId);
    store.setUserDeckCards(deckCards);

    // Fetch vocabulary cards for deck
    const cardIds = deckCards.map((dc) => dc.card_id);
    if (cardIds.length > 0) {
      const vocabCards = await srsApi.fetchCardsByIds(cardIds);
      store.setCardMap(vocabCards);
    }
  }, []);

  const loadDueCards = useCallback(async () => {
    const { userId, cardMap } = useAppStore.getState();
    if (!userId) return;

    const dueCards = await srsApi.fetchDueCards(userId);
    store.setDueCards(dueCards);

    // Ensure we have vocab cards for due cards
    const missingIds = dueCards
      .filter((dc) => !cardMap.has(dc.card_id))
      .map((dc) => dc.card_id);

    let allCards = Array.from(cardMap.values());
    if (missingIds.length > 0) {
      const newCards = await srsApi.fetchCardsByIds(missingIds);
      allCards = [...allCards, ...newCards];
      store.setCardMap(allCards);
    }

    // Build review session
    const sorted = sortDueCards(dueCards);
    const updatedCardMap = useAppStore.getState().cardMap;
    const session: ReviewCard[] = sorted
      .map((dc) => {
        const card = updatedCardMap.get(dc.card_id);
        return card ? { deckCard: dc, card } : null;
      })
      .filter(Boolean) as ReviewCard[];

    store.setCurrentReviewSession(session);
  }, []);

  const submitReview = useCallback(async (
    deckCard: ReviewCard['deckCard'],
    rating: SrsRating,
    durationMs: number
  ) => {
    const { userId } = useAppStore.getState();
    if (!userId) return;

    const easeBefore = deckCard.ease_factor;
    const intervalBefore = deckCard.interval_days;

    // Calculate new SRS state
    const update = calculateSrsUpdate(
      {
        ease_factor: deckCard.ease_factor,
        interval_days: deckCard.interval_days,
        repetitions: deckCard.repetitions,
        lapses: deckCard.lapses,
      },
      rating
    );

    // Optimistic update
    store.updateDeckCardInStore(deckCard.id, {
      ease_factor: update.ease_factor,
      interval_days: update.interval_days,
      repetitions: update.repetitions,
      due_date: update.due_date,
      lapses: update.lapses,
      status: update.status,
      last_reviewed_at: new Date().toISOString(),
      last_rating: rating,
    });

    // Persist
    await srsApi.updateDeckCard(deckCard.id, {
      ease_factor: update.ease_factor,
      interval_days: update.interval_days,
      repetitions: update.repetitions,
      due_date: update.due_date,
      lapses: update.lapses,
      status: update.status,
      last_reviewed_at: new Date().toISOString(),
      last_rating: rating,
    });

    // Log review
    await srsApi.logReview({
      user_id: userId,
      user_deck_card_id: deckCard.id,
      card_id: deckCard.card_id,
      rating,
      ease_factor_before: easeBefore,
      ease_factor_after: update.ease_factor,
      interval_before: intervalBefore,
      interval_after: update.interval_days,
      review_duration_ms: durationMs,
    });

    // Advance session
    store.advanceReviewSession();
  }, []);

  const createCard = useCallback(async (
    frontText: string,
    backText: string,
    tags: string[]
  ) => {
    const { userId } = useAppStore.getState();
    if (!userId) return null;

    const card = await srsApi.createVocabularyCard({
      creator_id: userId,
      front_text: frontText,
      back_text: backText,
      tags,
    });

    // Trigger TTS generation
    srsApi.triggerTtsGeneration(card.id, frontText);

    // Add to own deck
    await srsApi.addCardToDeck(userId, card.id);

    // Refresh
    await loadDeck();

    return card;
  }, []);

  const addToDeck = useCallback(async (cardId: string) => {
    const { userId } = useAppStore.getState();
    if (!userId) return;

    await srsApi.addCardToDeck(userId, cardId);
    await loadDeck();
  }, []);

  const loadStats = useCallback(async () => {
    const { userId } = useAppStore.getState();
    if (!userId) return;

    const stats = await srsApi.fetchSrsStats(userId);
    store.setSrsStats(stats);
  }, []);

  const searchLibrary = useCallback(async (
    search?: string,
    tags?: string[],
    offset?: number
  ) => {
    const cards = await srsApi.fetchLibraryCards({
      search,
      tags,
      limit: 20,
      offset: offset || 0,
    });
    store.setLibraryCards(cards);
    return cards;
  }, []);

  return {
    loadDeck,
    loadDueCards,
    submitReview,
    createCard,
    addToDeck,
    loadStats,
    searchLibrary,
  };
}
