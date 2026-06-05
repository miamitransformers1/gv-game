/**
 * The business engine — generic, industry-agnostic.
 *
 * SLICE 1 ("the world you enter"): the economy is populated entirely by AI
 * actors who bid, win, deliver, deal, raise funds, expand, and go bust on their
 * own — producing a living WORLD FEED. The player is a person observing it; they
 * don't act yet (that's the next slice). The mechanics here (bidding, execution,
 * reputation) are the same ones the player will plug into later.
 *
 * Pure functions over WorldState + a seeded RNG. No fixed income, no formulas.
 */
import type { Company, Employee, GameEvent, Role, WorldState } from "./types";
import { industry } from "./industry";
import { SeededRng, clamp } from "./rng";

const ORG = ["Apex", "Meridian", "Harbor", "Vertex", "Summit", "Ironwood", "Crestline", "Bluewater", "Northgate", "Pinnacle", "Stonebridge", "Cardinal", "Atlas", "Beacon", "Vanguard", "Redwood", "Kestrel", "Halcyon", "Dorsey", "Marlowe", "Easton", "Granite", "Sable", "Whitlock"];
const SUFFIX: Record<string, string[]> = {
  consulting: ["Partners", "Advisory", "Group", "Consulting"],
  logistics: ["Logistics", "Freight", "Transport", "Distribution"],
  software: ["Labs", "Systems", "Software", "Digital"],
  construction: ["Builders", "Construction", "Contractors", "Development"],
};
const CLIENTS = ["the City of Brookfield", "Riverton Holdings", "Hammond Group", "Delta Retail", "Crestview Hospital", "the Port Authority", "Lakeside Mall", "Granite Bank", "Whitman Industries", "Fairlane Schools", "Orchard Foods", "Beacon Media"];
const FIRST = ["Alex", "Jordan", "Morgan", "Sam", "Casey", "Riley", "Taylor", "Jamie", "Dana", "Quinn", "Avery", "Reese", "Drew", "Noa", "Cruz", "Elena", "Marcus", "Priya", "Theo", "Lena"];
const LAST = ["Reyes", "Cole", "Nash", "Vance", "Pryor", "Mercer", "Ibarra", "Donovan", "Salas", "Holt", "Bauer", "Quintero", "Frey", "Okafor", "Lindqvist", "Karver", "Mboya", "Bianchi"];

const pick = <T>(rng: SeededRng, a: T[]): T => a[Math.floor(rng.next() * a.length)]!;
let counter = 0;
const uid = (p: string, tick: number) => `${p}-${tick}-${(counter++).toString(36)}`;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export const companyById = (w: WorldState, id: string): Company | undefined => w.companies.find((c) => c.id === id);
const roleCount = (c: Company, role: Role) => c.employees.filter((e) => e.role === role).length;
export const capacity = (c: Company) => 1 + roleCount(c, "operations");
export const activeProjects = (w: WorldState, id: string) => w.projects.filter((p) => p.companyId === id).length;
const indName = (w: WorldState, id: string) => industry(w.industries, id).name;

function salesEdge(c: Company): number {
  const s = c.employees.filter((e) => e.role === "sales" || e.role === "bizdev");
  return s.length ? Math.max(...s.map((e) => e.competence)) : 0;
}
function opsEdge(c: Company): number {
  const o = c.employees.filter((e) => e.role === "operations");
  return o.length ? o.reduce((s, e) => s + e.competence, 0) / o.length : 0.4;
}
function logEvent(w: WorldState, e: GameEvent) { w.log = [e, ...w.log].slice(0, 80); }

// --- the living economy (AI actors) ------------------------------------------

function spawnOpportunities(w: WorldState, rng: SeededRng) {
  const econ = 0.7 + (w.economy.businessConfidence / 100) * 0.7;
  for (const ind of w.industries) {
    const open = w.opportunities.filter((o) => o.industryId === ind.id).length;
    if (open >= 6) continue;
    if (rng.next() > ind.opportunityRate * econ) continue;
    const estValue = Math.round(ind.value[0] + rng.next() * (ind.value[1] - ind.value[0]));
    const baseCost = Math.round(estValue * ind.costRatio * (0.88 + rng.next() * 0.24));
    const dur = Math.round(ind.duration[0] + rng.next() * (ind.duration[1] - ind.duration[0]));
    const window = Math.round(ind.bidWindow[0] + rng.next() * (ind.bidWindow[1] - ind.bidWindow[0]));
    w.opportunities.push({
      id: uid("opp", w.tick), industryId: ind.id, client: pick(rng, CLIENTS),
      estValue, baseCost, durationDays: dur, openedTick: w.tick, closesTick: w.tick + window, bids: [], resolved: false,
    });
  }
}

function aiBids(w: WorldState, rng: SeededRng) {
  for (const o of w.opportunities) {
    if (o.resolved) continue;
    for (const c of w.companies) {
      if (c.industryId !== o.industryId) continue;
      if (o.bids.some((b) => b.companyId === c.id)) continue;
      if (activeProjects(w, c.id) >= capacity(c)) continue;
      if (rng.next() > 0.45) continue;
      const price = Math.round(o.baseCost * (0.9 + rng.next() * 0.2) * (1 + c.aiMargin) * (0.96 + rng.next() * 0.08));
      o.bids.push({ companyId: c.id, price });
    }
  }
}

function resolveBids(w: WorldState, rng: SeededRng) {
  const closing = w.opportunities.filter((o) => !o.resolved && o.closesTick <= w.tick);
  for (const o of closing) {
    o.resolved = true;
    const budget = o.estValue * (1.05 + rng.next() * 0.18);
    let winner: { id: string; price: number; score: number } | null = null;
    for (const b of o.bids) {
      const c = companyById(w, b.companyId);
      if (!c) continue;
      const score = ((o.estValue - b.price) / o.estValue) * 2 + (c.reputation - 50) / 200 + salesEdge(c) * 0.08 + (rng.next() - 0.5) * 0.12 + (b.price <= budget ? 0 : -1);
      if (!winner || score > winner.score) winner = { id: b.companyId, price: b.price, score };
    }
    if (!winner) continue;
    const wc = companyById(w, winner.id)!;
    const ind = industry(w.industries, o.industryId);
    wc.cash -= o.baseCost * ind.mobilization;
    wc.wins++;
    w.projects.push({ id: uid("prj", w.tick), companyId: wc.id, client: o.client, industryId: o.industryId, price: winner.price, baseCost: o.baseCost, startedTick: w.tick, completesTick: w.tick + o.durationDays });
    // Surface notable wins to the world feed.
    if (o.estValue > 30_000 || rng.next() < 0.22) {
      logEvent(w, { tick: w.tick, kind: "win", category: "contract", message: `${wc.name} won ${o.client}'s ${ind.name.toLowerCase()} contract — $${fmt(winner.price)}.` });
    }
  }
  w.opportunities = w.opportunities.filter((o) => !o.resolved);
}

function resolveProjects(w: WorldState, rng: SeededRng) {
  const done = w.projects.filter((p) => p.completesTick <= w.tick);
  if (!done.length) return;
  w.projects = w.projects.filter((p) => p.completesTick > w.tick);
  for (const p of done) {
    const c = companyById(w, p.companyId);
    if (!c) continue;
    const ind = industry(w.industries, p.industryId);
    const ops = opsEdge(c);
    const swing = (rng.next() - 0.5) * 2;
    const actualCost = Math.max(p.baseCost * 0.6, p.baseCost * (1 + ind.costVariance * swing * (1 - ops * 0.55)));
    const profit = p.price - actualCost - p.baseCost * ind.mobilization * 0; // mobilization already paid
    c.cash += p.price - (actualCost - p.baseCost * ind.mobilization);
    c.completed++;
    c.reputation = clamp(c.reputation + (profit > 0 ? 1 + rng.next() * 2 : -(2 + rng.next() * 3)), 0, 100);
    for (const e of c.employees) e.observed = clamp(e.observed + (e.competence - e.observed) * 0.25, 0, 1);
    if (actualCost > p.price * 1.5 && rng.next() < 0.5) {
      logEvent(w, { tick: w.tick, kind: "overrun", category: "company", message: `${c.name}'s ${p.client} project blew its budget — a costly stumble.` });
    }
  }
}

function payroll(w: WorldState, rng: SeededRng) {
  if (w.tick === 0 || w.tick % 30 !== 0) return;
  for (const c of w.companies) {
    c.cash -= c.employees.reduce((s, e) => s + e.salaryMonthly, 0);
    if (c.cash < -120_000 && rng.next() < 0.6) {
      logEvent(w, { tick: w.tick, kind: "bankruptcy", category: "bankruptcy", good: false, message: `${c.name} filed for bankruptcy after a cash crunch.` });
      c.cash = 40_000; c.reputation = clamp(c.reputation - 10, 0, 100); // refinanced, limps on
    }
  }
}

/** Ambient deals & moves that make the world feel vast and alive. */
function worldFlavor(w: WorldState, rng: SeededRng) {
  if (rng.next() > 0.7) return;
  const a = pick(rng, w.companies);
  const districts = w.map.districts.map((d) => d.name);
  const r = rng.next();
  if (r < 0.16) {
    const peers = w.companies.filter((c) => c.industryId === a.industryId && c.id !== a.id);
    if (peers.length) logEvent(w, { tick: w.tick, kind: "ma", category: "deal", message: `${a.name} acquired ${pick(rng, peers).name}.` });
  } else if (r < 0.32) {
    logEvent(w, { tick: w.tick, kind: "fund", category: "fund", message: `${a.name} is raising a $${2 + Math.floor(rng.next() * 40)}M fund — seeking partners.` });
  } else if (r < 0.48) {
    logEvent(w, { tick: w.tick, kind: "land", category: "market", message: `${pick(rng, districts)} land ${rng.next() < 0.62 ? "up" : "down"} ${1 + Math.floor(rng.next() * 6)}% this quarter.` });
  } else if (r < 0.62) {
    logEvent(w, { tick: w.tick, kind: "expand", category: "company", message: `${a.name} opened a new facility in ${pick(rng, districts)}.` });
  } else if (r < 0.76) {
    logEvent(w, { tick: w.tick, kind: "tender", category: "contract", message: `The City is tendering a $${1 + Math.floor(rng.next() * 6)}M ${indName(w, a.industryId).toLowerCase()} contract.` });
  } else if (r < 0.9) {
    logEvent(w, { tick: w.tick, kind: "scout", category: "deal", message: `${a.ownerName} is scouting acquisition targets in ${indName(w, a.industryId).toLowerCase()}.` });
  } else {
    logEvent(w, { tick: w.tick, kind: "found", category: "company", message: `A new ${indName(w, a.industryId).toLowerCase()} venture just launched near ${pick(rng, districts)}.` });
  }
}

export function tickEngine(w: WorldState, rng: SeededRng) {
  spawnOpportunities(w, rng);
  aiBids(w, rng);
  resolveBids(w, rng);
  resolveProjects(w, rng);
  payroll(w, rng);
  worldFlavor(w, rng);
}

// --- seeding ------------------------------------------------------------------

export function seedCompanies(w: WorldState, rng: SeededRng) {
  for (const ind of w.industries) {
    const n = 7 + Math.floor(rng.next() * 4); // a crowded market
    for (let i = 0; i < n; i++) {
      const c: Company = {
        id: uid("co", 0),
        name: `${pick(rng, ORG)} ${pick(rng, SUFFIX[ind.id] ?? ["Group"])}`,
        ownerName: `${pick(rng, FIRST)} ${pick(rng, LAST)}`,
        industryId: ind.id, owner: "ai",
        cash: 50_000 + rng.next() * 250_000, reputation: 40 + rng.next() * 35,
        employees: [], wins: 0, losses: 0, completed: 0, aiMargin: 0.18 + rng.next() * 0.25,
      };
      const staff = 1 + Math.floor(rng.next() * 3);
      for (let k = 0; k < staff; k++) {
        const role: Role = rng.next() < 0.5 ? "operations" : "sales";
        const emp: Employee = {
          id: uid("emp", 0), name: `${pick(rng, FIRST)} ${pick(rng, LAST)}`, role,
          competence: 0.4 + rng.next() * 0.5, observed: 0.5, reliability: 0.5 + rng.next() * 0.4,
          riskTolerance: rng.next(), salaryMonthly: 2_000, morale: 0.7, hiredTick: 0,
        };
        c.employees.push(emp);
      }
      w.companies.push(c);
    }
  }
}
