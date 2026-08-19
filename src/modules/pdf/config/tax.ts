export const taxConfig = {
  /** VAT rate as decimal (e.g., 0.19 for 19%) */
  rate: 0.19,
  /** Whether VAT applies to this business. Set false when exempt. */
  applies: false,
} as const;
