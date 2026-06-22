// Hela Design Tokens
// Mirror of the prototype HTML design system

export const Colors = {
  // Backgrounds
  bg:       '#080E14',
  bgCard:   '#0F1923',
  bgRaised: '#162030',

  // Borders
  border:   '#1E2D3D',

  // Brand
  green:    '#00D26A',
  greenDim: 'rgba(0, 210, 106, 0.13)',
  greenMid: 'rgba(0, 210, 106, 0.33)',

  // Semantic
  red:      '#FF4D6A',
  redDim:   'rgba(255, 77, 106, 0.09)',
  amber:    '#FFB547',
  blue:     '#4A9EFF',

  // Text
  text1:    '#F0F4F8',
  text2:    '#8A9BAE',
  text3:    '#4A5E72',

  // Premium
  gold:     '#FFD700',
} as const;

export const Typography = {
  // Space Grotesk — UI copy
  sans: 'SpaceGrotesk',
  sansLight:    'SpaceGrotesk-Light',
  sansRegular:  'SpaceGrotesk-Regular',
  sansMedium:   'SpaceGrotesk-Medium',
  sansSemiBold: 'SpaceGrotesk-SemiBold',
  sansBold:     'SpaceGrotesk-Bold',

  // Space Mono — all financial figures
  mono:        'SpaceMono',
  monoRegular: 'SpaceMono-Regular',
  monoBold:    'SpaceMono-Bold',
} as const;

export const FontSize = {
  xs:   10,
  sm:   12,
  base: 14,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 34,
} as const;

export const Spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  '2xl': 32,
  '3xl': 48,
} as const;

export const Radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  full: 999,
} as const;

// Category metadata — emoji + label + color
export const CategoryMeta: Record<string, { emoji: string; label: string; color: string }> = {
  FOOD_AND_GROCERIES:   { emoji: '🍔', label: 'Food & Groceries',   color: '#00D26A' },
  TRANSPORT:            { emoji: '🚌', label: 'Transport',           color: '#4A9EFF' },
  BILLS_AND_UTILITIES:  { emoji: '💡', label: 'Bills & Utilities',   color: '#FFB547' },
  AIRTIME_AND_INTERNET: { emoji: '📶', label: 'Airtime & Internet',  color: '#9B59B6' },
  SHOPPING:             { emoji: '🛍️', label: 'Shopping',            color: '#E74C3C' },
  HEALTH:               { emoji: '🏥', label: 'Health',              color: '#1ABC9C' },
  EDUCATION:            { emoji: '🎓', label: 'Education',           color: '#3498DB' },
  FAMILY_SUPPORT:       { emoji: '👨‍👩‍👧', label: 'Family Support',     color: '#E67E22' },
  ENTERTAINMENT:        { emoji: '🎬', label: 'Entertainment',       color: '#E91E63' },
  SAVINGS:              { emoji: '💰', label: 'Savings',             color: '#2ECC71' },
  LOANS:                { emoji: '💳', label: 'Loans',               color: '#95A5A6' },
  BUSINESS:             { emoji: '🏢', label: 'Business',            color: '#34495E' },
  TRAVEL:               { emoji: '✈️', label: 'Travel',              color: '#00BCD4' },
  GIFTS:                { emoji: '🎁', label: 'Gifts',               color: '#F06292' },
  OTHERS:               { emoji: '🔵', label: 'Others',              color: '#607D8B' },
  CHARGES:              { emoji: '💸', label: 'Charges',             color: '#FF4D6A' },
  INCOME:               { emoji: '💵', label: 'Income',              color: '#00D26A' },
};
