import { Easing } from 'react-native-reanimated';

/** Panel and page moves. High damping so the edge does not slide past the screen. */
export const SLIDE_SPRING = { duration: 380, dampingRatio: 0.94 } as const;

/** Short rises. Settles on the target with almost no bounce. */
export const ENTER_SPRING = { duration: 480, dampingRatio: 0.84 } as const;

/** Reward pops and path dots. A small, soft overshoot. */
export const POP_SPRING = { duration: 520, dampingRatio: 0.72 } as const;

/** Fast press and hop landings. */
export const TAP_SPRING = { duration: 240, dampingRatio: 0.7 } as const;

export const FADE_IN = { duration: 240, easing: Easing.out(Easing.cubic) } as const;

export const FADE_OUT = { duration: 180, easing: Easing.in(Easing.cubic) } as const;
