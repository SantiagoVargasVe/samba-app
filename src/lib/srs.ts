import { SrsRating, UserDeckCard } from '../types';

// ============================================================
// SM-2 SPACED REPETITION ALGORITHM
// ============================================================

export interface SrsUpdate {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  due_date: string;
  lapses: number;
  status: 'learning' | 'review';
}

/**
 * Calculate the next SRS state based on SM-2 algorithm.
 * Rating: 1=Again, 2=Hard, 3=Good, 4=Easy
 */
export function calculateSrsUpdate(
  current: {
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    lapses: number;
  },
  rating: SrsRating
): SrsUpdate {
  let { ease_factor, interval_days, repetitions, lapses } = current;

  if (rating === 1) {
    // Again: reset to learning
    repetitions = 0;
    interval_days = 1;
    lapses += 1;
    ease_factor = Math.max(1.3, ease_factor - 0.2);
    return {
      ease_factor,
      interval_days,
      repetitions,
      due_date: addDays(new Date(), interval_days),
      lapses,
      status: 'learning',
    };
  }

  // Adjust ease factor
  if (rating === 2) {
    ease_factor = Math.max(1.3, ease_factor - 0.15);
  } else if (rating === 4) {
    ease_factor = ease_factor + 0.15;
  }
  // rating 3 = no change to ease_factor

  // Calculate next interval
  if (repetitions === 0) {
    interval_days = 1;
  } else if (repetitions === 1) {
    interval_days = 6;
  } else {
    interval_days = Math.round(interval_days * ease_factor);
  }

  // Apply rating modifier
  if (rating === 2) {
    interval_days = Math.max(1, Math.round(interval_days * 0.8));
  } else if (rating === 4) {
    interval_days = Math.round(interval_days * 1.3);
  }

  repetitions += 1;

  return {
    ease_factor,
    interval_days,
    repetitions,
    due_date: addDays(new Date(), interval_days),
    lapses,
    status: repetitions >= 2 ? 'review' : 'learning',
  };
}

/**
 * Count how many cards are due for review.
 */
export function countDueCards(deckCards: UserDeckCard[]): number {
  const today = new Date().toISOString().split('T')[0];
  return deckCards.filter((c) => c.due_date <= today && c.status !== 'suspended').length;
}

/**
 * Sort due cards: learning cards first, then oldest due date first.
 */
export function sortDueCards(deckCards: UserDeckCard[]): UserDeckCard[] {
  const today = new Date().toISOString().split('T')[0];
  return deckCards
    .filter((c) => c.due_date <= today && c.status !== 'suspended')
    .sort((a, b) => {
      // Learning cards first
      if (a.status === 'learning' && b.status !== 'learning') return -1;
      if (b.status === 'learning' && a.status !== 'learning') return 1;
      // Then by due date (oldest first)
      return a.due_date.localeCompare(b.due_date);
    });
}

/**
 * Predict what the next interval would be for each rating.
 * Shown on rating buttons so user can see the consequences.
 */
export function predictIntervals(
  current: {
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    lapses: number;
  }
): Record<SrsRating, string> {
  const predictions: Record<SrsRating, string> = {} as Record<SrsRating, string>;
  for (const rating of [1, 2, 3, 4] as SrsRating[]) {
    const result = calculateSrsUpdate(current, rating);
    predictions[rating] = formatInterval(result.interval_days);
  }
  return predictions;
}

/**
 * Calculate retention rate from recent ratings.
 */
export function calculateRetentionRate(ratings: SrsRating[]): number {
  if (ratings.length === 0) return 0;
  const successful = ratings.filter((r) => r >= 3).length;
  return Math.round((successful / ratings.length) * 100);
}

/**
 * Format interval days as human-readable string.
 */
export function formatInterval(days: number): string {
  if (days < 1) return '<1d';
  if (days === 1) return '1d';
  if (days < 30) return `${days}d`;
  if (days < 365) {
    const months = Math.round(days / 30);
    return `${months}mo`;
  }
  const years = (days / 365).toFixed(1);
  return `${years}y`;
}

// ============================================================
// HELPERS
// ============================================================

function addDays(date: Date, days: number): string {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString().split('T')[0];
}
