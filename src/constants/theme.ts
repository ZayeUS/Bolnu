/**
 * Semantic colors for StyleSheet components.
 * Class-based styles should use the same tokens via Tailwind (`bg-danfe-cream`, `text-ink`).
 */

import '@/global.css';

import { Platform } from 'react-native';

import { palette } from '@/constants/palette';

export { palette };

export const Colors = {
  light: {
    text: palette.ink,
    background: palette.danfe.cream,
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E4E3F2',
    textSecondary: '#4A476E',
    action: palette.danfe.crimson,
    reward: palette.danfe.amber,
    success: palette.danfe.teal,
    incorrect: palette.coral,
  },
  dark: {
    text: palette.danfe.cream,
    background: palette.danfe.indigo,
    backgroundElement: '#3B3A8C',
    backgroundSelected: '#4E4C9E',
    textSecondary: '#D5D4E8',
    action: palette.danfe.crimson,
    reward: palette.danfe.amber,
    success: palette.danfe.teal,
    incorrect: palette.coral,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
