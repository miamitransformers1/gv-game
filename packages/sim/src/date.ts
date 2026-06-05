/**
 * Game-time helpers. Simplified calendar: 30 days = 1 month, 360 = 1 year.
 * (Good enough for the sim; the player only ever sees months/years.)
 */
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export interface GameDate {
  year: number;
  /** 0–11 */
  month: number;
  /** 0–29 */
  day: number;
}

export function gameDate(tick: number, startYear: number): GameDate {
  return {
    year: startYear + Math.floor(tick / 360),
    month: Math.floor((tick % 360) / 30),
    day: tick % 30,
  };
}

export function formatDate(tick: number, startYear: number): string {
  const d = gameDate(tick, startYear);
  return `${MONTHS[d.month]} ${d.year}`;
}

/** True on the first day of a game-month — handy for monthly reporting. */
export function isMonthStart(tick: number): boolean {
  return tick % 30 === 0;
}
