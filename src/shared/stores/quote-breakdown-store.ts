import { create } from 'zustand';

import type { LineTotalResult } from '@/modules/documents/lib/totals/compute/compute-line-total';

type QuoteBreakdownState = {
  /**
   * Live per-line totals from "Desglose de la cotización", pushed on every
   * edit — bypasses the name-required persistence filter (`tablesToItems`)
   * so a row with a price but no Concepto yet still counts toward the
   * running total. Single source of truth: `quote-form-totals.tsx` and
   * `payment-plan-section.tsx` both derive their reference numbers from
   * this instead of each re-deriving the breakdown total its own way.
   *
   * Why this store coexists with TanStack Form: the breakdown total is a
   * *live, cross-component derived value* consumed by two siblings
   * (`quote-form-totals.tsx`, `payment-plan-section.tsx`) that are not in a
   * parent/child relationship, so neither can read it straight off the
   * other's local state. It also must reflect rows that `tablesToItems`
   * filters out of the persisted form value (a row with a price but no
   * Concepto is still "real" for display purposes, just not yet
   * submittable). TanStack Form holds the *submitted contract* — what will
   * actually be sent to the API; this store holds *transient UI-derived
   * math* that several subtrees need to read without a shared parent.
   * Rule of thumb: anything that ends up in the payload lives in the form;
   * anything derived for display only, needed by more than one subtree,
   * lives here.
   */
  lines: LineTotalResult[];
  setBreakdownLines: (lines: LineTotalResult[]) => void;
};

export const useQuoteBreakdownStore = create<QuoteBreakdownState>((set) => ({
  lines: [],
  setBreakdownLines: (lines) => set({ lines }),
}));
