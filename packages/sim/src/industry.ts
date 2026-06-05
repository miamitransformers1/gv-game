/**
 * The industry registry — DATA ONLY.
 *
 * Each entry is just numbers fed to the generic engine. Nothing about
 * transformers, software, or construction is hardcoded in logic — they differ
 * solely by these parameters. Add an industry by adding a config object.
 */
import type { IndustryConfig } from "./types";

export const INDUSTRIES: IndustryConfig[] = [
  {
    id: "consulting", name: "Consulting",
    value: [4_000, 16_000], costRatio: 0.52, costVariance: 0.22,
    duration: [4, 12], bidWindow: [2, 4], opportunityRate: 0.55, mobilization: 0.2,
  },
  {
    id: "logistics", name: "Logistics & Freight",
    value: [9_000, 45_000], costRatio: 0.84, costVariance: 0.18,
    duration: [6, 20], bidWindow: [2, 4], opportunityRate: 0.5, mobilization: 0.35,
  },
  {
    id: "software", name: "Software",
    value: [20_000, 130_000], costRatio: 0.5, costVariance: 0.42,
    duration: [15, 45], bidWindow: [3, 5], opportunityRate: 0.3, mobilization: 0.25,
  },
  {
    id: "construction", name: "Construction",
    value: [60_000, 320_000], costRatio: 0.78, costVariance: 0.34,
    duration: [25, 70], bidWindow: [3, 6], opportunityRate: 0.22, mobilization: 0.45,
  },
];

export function industry(industries: IndustryConfig[], id: string): IndustryConfig {
  return industries.find((i) => i.id === id) ?? industries[0]!;
}
