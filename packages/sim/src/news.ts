/**
 * News (doc 09) — generic, generated from the macro economy.
 *
 * Headlines emerge from shifts in conditions (rates, confidence, unemployment).
 * Industry-agnostic: no specific sector is hardcoded.
 */
import type { EconomyState, NewsItem } from "./types";
import { SeededRng } from "./rng";

interface Template { headline: string; sentiment: number }

export function maybeGenerateNews(econ: EconomyState, prev: EconomyState, tick: number, rng: SeededRng): NewsItem | null {
  const c: Template[] = [];
  const dRate = econ.interestRate - prev.interestRate;
  if (econ.interestRate > 5.5) c.push({ headline: "Central bank holds rates high to fight inflation", sentiment: -0.5 });
  if (dRate > 0.15) c.push({ headline: "Borrowing costs climb as policymakers tighten", sentiment: -0.4 });
  if (dRate < -0.15) c.push({ headline: "Rate-cut hopes lift business sentiment", sentiment: 0.4 });
  if (econ.businessConfidence > 60) c.push({ headline: "Corporate optimism hits a multi-year high", sentiment: 0.5 });
  if (econ.businessConfidence < 40) c.push({ headline: "Boardrooms turn cautious as the outlook dims", sentiment: -0.5 });
  if (econ.unemployment > 6.5) c.push({ headline: "Layoffs mount as unemployment ticks up", sentiment: -0.5 });
  if (econ.inflation > 4) c.push({ headline: "Inflation runs hot, squeezing margins", sentiment: -0.3 });

  if (c.length > 0) {
    if (rng.next() > 0.06) return null;
    const p = c[Math.floor(rng.next() * c.length)]!;
    return { tick, headline: p.headline, sentiment: p.sentiment };
  }
  if (rng.next() > 0.015) return null;
  const ambient = ["Markets drift in quiet trading", "Analysts split on where the economy heads next", "Firms wait on fresh economic data"];
  return { tick, headline: ambient[Math.floor(rng.next() * ambient.length)]!, sentiment: 0.03 };
}
