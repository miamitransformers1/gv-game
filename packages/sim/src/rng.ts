/**
 * Seeded, deterministic random number generator.
 *
 * The entire simulation's randomness flows through this. Because the state is a
 * single 32-bit integer that we persist on the world, a given world + seed
 * always replays identically — which is what makes the sim reproducible,
 * debuggable, and fair in multiplayer (no hidden re-rolls).
 *
 * Algorithm: mulberry32 — small, fast, good enough for a game economy.
 */
export class SeededRng {
  /** Current internal state. Persist this on the world to resume deterministically. */
  state: number;

  constructor(seed: number) {
    // Coerce to an unsigned 32-bit integer.
    this.state = seed >>> 0;
  }

  /** Uniform float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Uniform float in [min, max). */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Standard-normal sample (mean 0, stddev 1) via Box–Muller. */
  normal(): number {
    // Avoid log(0).
    const u1 = this.next() || Number.EPSILON;
    const u2 = this.next();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
}

/** Clamp a value into [min, max]. */
export function clamp(x: number, min: number, max: number): number {
  return x < min ? min : x > max ? max : x;
}
