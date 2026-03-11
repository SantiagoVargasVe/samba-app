import { supabase, query, insert, update, del, rpc } from '../lib/supabase/client';
import {
  VocabularyCard,
  UserDeckCard,
  CardReviewLog,
  SrsRating,
  SrsStats,
} from '../types';

// ============================================================
// VOCABULARY CARDS (public library)
// ============================================================

export async function fetchLibraryCards(options?: {
  search?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}): Promise<VocabularyCard[]> {
  const params: string[] = ['select=*', 'order=usage_count.desc'];

  if (options?.search) {
    params.push(`or=(front_text.ilike.*${options.search}*,back_text.ilike.*${options.search}*)`);
  }

  if (options?.tags && options.tags.length > 0) {
    params.push(`tags=cs.{${options.tags.join(',')}}`);
  }

  if (options?.limit) {
    params.push(`limit=${options.limit}`);
  }

  if (options?.offset) {
    params.push(`offset=${options.offset}`);
  }

  const { data, error } = await query<VocabularyCard[]>('vocabulary_cards', params.join('&'));
  if (error) throw error;
  return data || [];
}

export async function createVocabularyCard(card: {
  creator_id: string;
  front_text: string;
  back_text: string;
  front_language?: string;
  back_language?: string;
  tags?: string[];
}): Promise<VocabularyCard> {
  const { data, error } = await insert<VocabularyCard>('vocabulary_cards', {
    creator_id: card.creator_id,
    front_text: card.front_text,
    back_text: card.back_text,
    front_language: card.front_language || 'pt-BR',
    back_language: card.back_language || 'es',
    tags: card.tags || [],
    tts_status: 'pending',
  });
  if (error) throw error;
  return data!;
}

export async function fetchCardById(cardId: string): Promise<VocabularyCard | null> {
  const { data, error } = await query<VocabularyCard[]>('vocabulary_cards', `select=*&id=eq.${cardId}`);
  if (error) throw error;
  return data?.[0] ?? null;
}

export async function fetchCardsByIds(cardIds: string[]): Promise<VocabularyCard[]> {
  if (cardIds.length === 0) return [];
  const { data, error } = await query<VocabularyCard[]>(
    'vocabulary_cards',
    `select=*&id=in.(${cardIds.join(',')})`
  );
  if (error) throw error;
  return data || [];
}

// ============================================================
// USER DECK CARDS
// ============================================================

export async function addCardToDeck(userId: string, cardId: string): Promise<UserDeckCard> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await insert<UserDeckCard>('user_deck_cards', {
    user_id: userId,
    card_id: cardId,
    ease_factor: 2.5,
    interval_days: 0,
    repetitions: 0,
    due_date: today,
    lapses: 0,
    status: 'learning',
  });
  if (error) throw error;

  // Increment usage count
  await rpc('increment_usage_count', { p_card_id: cardId });

  return data!;
}

export async function fetchUserDeck(userId: string): Promise<UserDeckCard[]> {
  const { data, error } = await query<UserDeckCard[]>(
    'user_deck_cards',
    `select=*&user_id=eq.${userId}&order=due_date.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function fetchDueCards(userId: string): Promise<UserDeckCard[]> {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await query<UserDeckCard[]>(
    'user_deck_cards',
    `select=*&user_id=eq.${userId}&due_date=lte.${today}&status=neq.suspended&order=due_date.asc`
  );
  if (error) throw error;
  return data || [];
}

export async function updateDeckCard(
  id: string,
  updates: Partial<UserDeckCard>
): Promise<void> {
  const { error } = await update('user_deck_cards', `id=eq.${id}`, updates, { single: false });
  if (error) throw error;
}

export async function removeCardFromDeck(id: string): Promise<void> {
  const { error } = await del('user_deck_cards', `id=eq.${id}`);
  if (error) throw error;
}

// ============================================================
// REVIEW LOG
// ============================================================

export async function logReview(review: {
  user_id: string;
  user_deck_card_id: string;
  card_id: string;
  rating: SrsRating;
  ease_factor_before: number;
  ease_factor_after: number;
  interval_before: number;
  interval_after: number;
  review_duration_ms?: number;
}): Promise<CardReviewLog> {
  const { data, error } = await insert<CardReviewLog>('card_review_log', review);
  if (error) throw error;
  return data!;
}

export async function fetchRecentReviews(
  userId: string,
  days: number = 7
): Promise<CardReviewLog[]> {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const { data, error } = await query<CardReviewLog[]>(
    'card_review_log',
    `select=*&user_id=eq.${userId}&created_at=gte.${since.toISOString()}&order=created_at.desc`
  );
  if (error) throw error;
  return data || [];
}

// ============================================================
// STATS (RPC)
// ============================================================

export async function fetchSrsStats(userId: string): Promise<SrsStats> {
  const { data, error } = await rpc<SrsStats>('get_srs_stats', { p_user_id: userId });
  if (error) throw error;
  return data || {
    total_cards: 0,
    cards_due: 0,
    reviews_today: 0,
    minutes_today: 0,
    retention_rate: 0,
  };
}

// ============================================================
// TTS
// ============================================================

export async function triggerTtsGeneration(
  cardId: string,
  text: string,
  language: string = 'pt-BR'
): Promise<void> {
  if (process.env.NEXT_PUBLIC_ENABLE_TTS !== 'true') return;
  const { error } = await supabase.functions.invoke('tts-generate', {
    body: { card_id: cardId, text, language },
  });
  if (error) console.warn('TTS generation failed:', error);
}

export function getTtsAudioUrl(path: string): string {
  const { data } = supabase.storage.from('tts-audio').getPublicUrl(path);
  return data.publicUrl;
}
