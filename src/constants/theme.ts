export const COLORS = {
  // Primary palette - warm, Brazilian-inspired
  primary: '#E85D26',
  primaryLight: '#FF8A5C',
  primaryDark: '#C44A1C',

  // Secondary
  secondary: '#2D9CDB',
  secondaryLight: '#6DC4F0',
  secondaryDark: '#1A7BB5',

  // Accent
  accent: '#27AE60',
  accentLight: '#6FCF97',
  warning: '#F2C94C',
  error: '#EB5757',

  // Neutrals
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceElevated: '#F5F5F5',
  border: '#E0E0E0',
  borderLight: '#F0F0F0',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#FFFFFF',

  // Status
  locked: '#D1D5DB',
  active: '#2D9CDB',
  completed: '#27AE60',

  // Categories
  pronunciation: '#E85D26',
  listening: '#2D9CDB',
  vocabulary: '#9B59B6',
  grammar: '#F2C94C',
  speaking: '#27AE60',
  reflection: '#6B7280',
  review: '#EB5757',
};

export const CATEGORY_COLORS: Record<string, string> = {
  pronunciation: COLORS.pronunciation,
  listening: COLORS.listening,
  vocabulary: COLORS.vocabulary,
  grammar: COLORS.grammar,
  speaking: COLORS.speaking,
  reflection: COLORS.reflection,
  review: COLORS.review,
};

export const CATEGORY_LABELS: Record<string, string> = {
  pronunciation: 'Pronunciation',
  listening: 'Listening',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  speaking: 'Speaking',
  reflection: 'Reflection',
  review: 'Review',
};
