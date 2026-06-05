/**
 * The macroeconomy tick (doc 03).
 *
 * Design principle: NOT "everything affects everything." Each indicator
 * mean-reverts toward a long-run normal, is nudged by a few *deliberate,
 * damped* couplings, and carries a little noise. The result has momentum and
 * inertia like a real economy instead of oscillating or exploding.
 */
import type { EconomyState } from "./types";
import { SeededRng, clamp } from "./rng";

/** Long-run normal each indicator drifts back toward. */
const NORMAL: EconomyState = {
  interestRate: 3,
  inflation: 2,
  consumerConfidence: 50,
  businessConfidence: 50,
  unemployment: 5,
  creditAvailability: 60,
};

/** Hard bounds — indicators can never leave these ranges. */
const BOUNDS: Record<keyof EconomyState, [number, number]> = {
  interestRate: [0, 15],
  inflation: [-2, 15],
  consumerConfidence: [0, 100],
  businessConfidence: [0, 100],
  unemployment: [2, 20],
  creditAvailability: [0, 100],
};

/** How strongly each indicator is pulled back toward normal per day. */
const REVERSION: Record<keyof EconomyState, number> = {
  interestRate: 0.01,
  inflation: 0.02,
  consumerConfidence: 0.03,
  businessConfidence: 0.03,
  unemployment: 0.02,
  creditAvailability: 0.03,
};

/** Daily noise (stddev) per indicator. Small — the economy moves slowly. */
const NOISE: Record<keyof EconomyState, number> = {
  interestRate: 0.015,
  inflation: 0.02,
  consumerConfidence: 0.25,
  businessConfidence: 0.25,
  unemployment: 0.02,
  creditAvailability: 0.3,
};

/** Advance the economy by one game-day. Pure: same input + rng ⇒ same output. */
export function tickEconomy(econ: EconomyState, rng: SeededRng): EconomyState {
  // Deliberate, damped couplings (computed from the *current* state).
  const couplings: Record<keyof EconomyState, number> = {
    // Central bank leans against inflation.
    interestRate: 0.02 * (econ.inflation - NORMAL.inflation),
    // Loose credit and high confidence stoke a little inflation.
    inflation:
      0.004 * (econ.creditAvailability - NORMAL.creditAvailability) +
      0.004 * (econ.businessConfidence - NORMAL.businessConfidence),
    // High rates and unemployment weigh on consumers.
    consumerConfidence:
      -0.15 * (econ.interestRate - NORMAL.interestRate) -
      0.2 * (econ.unemployment - NORMAL.unemployment),
    // High rates weigh on business sentiment.
    businessConfidence: -0.2 * (econ.interestRate - NORMAL.interestRate),
    // Weak business confidence pushes unemployment up.
    unemployment:
      0.03 * (econ.interestRate - NORMAL.interestRate) -
      0.01 * (econ.businessConfidence - NORMAL.businessConfidence),
    // Credit tightens when rates rise.
    creditAvailability: -0.4 * (econ.interestRate - NORMAL.interestRate),
  };

  const next = {} as EconomyState;
  for (const key of Object.keys(econ) as (keyof EconomyState)[]) {
    const reverted =
      econ[key] + REVERSION[key] * (NORMAL[key] - econ[key]);
    const nudged = reverted + couplings[key];
    const noisy = nudged + NOISE[key] * rng.normal();
    const [min, max] = BOUNDS[key];
    next[key] = clamp(noisy, min, max);
  }
  return next;
}

/** A fresh economy at its long-run normal (with a small starting jitter). */
export function createEconomy(rng: SeededRng): EconomyState {
  return {
    interestRate: clamp(NORMAL.interestRate + rng.normal() * 0.3, 0, 15),
    inflation: clamp(NORMAL.inflation + rng.normal() * 0.3, -2, 15),
    consumerConfidence: clamp(NORMAL.consumerConfidence + rng.normal() * 3, 0, 100),
    businessConfidence: clamp(NORMAL.businessConfidence + rng.normal() * 3, 0, 100),
    unemployment: clamp(NORMAL.unemployment + rng.normal() * 0.3, 2, 20),
    creditAvailability: clamp(NORMAL.creditAvailability + rng.normal() * 3, 0, 100),
  };
}
