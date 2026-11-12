/**
 * Bolnu color tokens.
 *
 * High-contrast, saturated UI for young kids, drawn from the Danfe mascot
 * and Nepali visual culture (Dhaka weave, festival powders, Himalayan plumage).
 * Tailwind class names come from these keys, e.g. `bg-danfe-teal`, `text-ink`.
 */
export const palette = {
  danfe: {
    /** Primary brand, dark surfaces, and headers. */
    indigo: "#2C2B68",
    /** Success, progress, and active match selections. */
    teal: "#06D6A0",
    /** Stars, coins, and correct answers. */
    amber: "#FF9F1C",
    /** Primary actions, streaks, and active targets. */
    crimson: "#E63946",
    /** Lesson cards and the main screen surface. */
    cream: "#F8F9FA",
  },
  /** Warm page behind the hub, lessons, and streak. */
  canvas: "#FFF7EF",
  festival: {
    /** Holi gulal accent for confetti, banners, and reward badges. */
    magenta: "#D81159",
    /** Surya yellow for festive highlights. */
    yellow: "#FFD166",
  },
  /** Body text and Dhaka-style card borders. Never use pure black. */
  ink: "#1E1B4B",
  /** Gentle incorrect state. Avoid harsh error red. */
  coral: "#FF8FA3",
} as const;
