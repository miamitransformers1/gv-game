/**
 * The client/server contract.
 *
 * The server runs the (internal) sim and projects it into these plain
 * snapshots to send over the wire; the client only ever sees these, never the
 * raw simulation internals. Kept deliberately independent of `@gv/sim` so the
 * wire format can evolve separately from the engine.
 *
 * This is a stub for now — fields will grow as the server takes shape (Step 6).
 */

export interface EconomySnapshot {
  interestRate: number;
  inflation: number;
  consumerConfidence: number;
  businessConfidence: number;
  unemployment: number;
  creditAvailability: number;
}

export interface CompanySnapshot {
  id: string;
  name: string;
  industry: string;
  cash: number;
  debt: number;
  lastRealizedRevenue: number;
  lastMonthlyNet: number;
  insolvent: boolean;
}

/** What the client receives on each check-in / live update. */
export interface WorldSnapshot {
  worldId: string;
  /** Human-readable game date, e.g. "Mar 2031". */
  date: string;
  tick: number;
  economy: EconomySnapshot;
  companies: CompanySnapshot[];
}
