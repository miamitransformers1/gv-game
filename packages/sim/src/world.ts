/**
 * The world — assembly + the persistent tick.
 *
 * SLICE 1: the player is a PERSON who has just arrived in a living economy. The
 * world is full of AI companies bidding, winning, dealing, expanding, and going
 * bust on their own — it runs whether or not the player does anything. The tick
 * advances that economy and grows the world feed.
 */
import type { GameEvent, WorldState } from "./types";
import { SeededRng } from "./rng";
import { createEconomy, tickEconomy } from "./economy";
import { maybeGenerateNews } from "./news";
import { INDUSTRIES } from "./industry";
import { seedCompanies, tickEngine } from "./engine";
import { createCityEconomy, growInitial, stepCity, deriveMap, applyShock } from "./cityeconomy";
import { createEstate, tickEstate, seedInbox } from "./estate";

export interface TickResult { next: WorldState; events: GameEvent[] }

/** How often (game-days) the live city-economy advances + re-derives its snapshot. */
const CITY_STEP_EVERY = 30;
/** How often the city invests in new infrastructure (moves land values). */
const INFRA_EVERY = 365;

export function tick(world: WorldState): TickResult {
  const rng = new SeededRng(world.rngState);
  const next = cloneDynamic(world);
  next.tick = world.tick + 1;
  next.economy = tickEconomy(world.economy, rng);

  const fresh = maybeGenerateNews(next.economy, world.economy, next.tick, rng);
  if (fresh && fresh.headline !== next.news[0]?.headline) next.news = [fresh, ...next.news].slice(0, 30);

  const before = next.log.length;
  tickEngine(next, rng);
  tickEstate(next, rng, next.log); // owners' situations evolve + AI competes for deals

  // The CITY continuously emerges: advance the tile-economy monthly and refresh
  // the visual snapshot (new `map` ref → the renderer updates). `city` is shared
  // mutable simulation state, advanced in place.
  // The city invests in infrastructure over time → land nearby appreciates. This
  // is what makes location speculation a real bet, and it generates stories.
  if (next.tick > 0 && next.tick % INFRA_EVERY === 0) {
    const c = Math.round((0.18 + rng.next() * 0.42) * next.city.cols);
    const r = Math.round((0.14 + rng.next() * 0.72) * next.city.rows);
    applyShock(next.city, "interchange", c, r);
    next.log = [{ tick: next.tick, kind: "infrastructure", category: "market", message: `The city breaks ground on a new expressway interchange in the ${r < next.city.rows * 0.4 ? "north" : r > next.city.rows * 0.6 ? "south" : "central"} ${c < next.city.cols * 0.45 ? "west side" : "corridor"}. Land values nearby are set to rise.` }, ...next.log].slice(0, 200);
  }

  if (next.tick % CITY_STEP_EVERY === 0) {
    stepCity(next.city);
    next.map = deriveMap(next.city);
    // monthly loan interest (leverage has a cost)
    next.player = { ...next.player, cash: next.player.cash - next.player.debt * (next.player.loanRate / 100) / 12 };
  }

  next.rngState = rng.state;
  return { next, events: next.log.slice(0, next.log.length - before) };
}

export function advance(world: WorldState, days: number): TickResult {
  let cur = world;
  const events: GameEvent[] = [];
  for (let i = 0; i < days; i++) { const r = tick(cur); cur = r.next; events.push(...r.events); }
  return { next: cur, events };
}

function cloneDynamic(w: WorldState): WorldState {
  return {
    ...w,
    economy: { ...w.economy },
    player: { ...w.player, properties: [...w.player.properties], stakes: [...w.player.stakes], holdings: [...w.player.holdings] },
    estate: { owners: w.estate.owners.map((o) => ({ ...o, secrets: { ...o.secrets } })), byKey: { ...w.estate.byKey }, known: { ...w.estate.known } },
    inbox: [...w.inbox],
    companies: w.companies.map((c) => ({ ...c, employees: c.employees.map((e) => ({ ...e })) })),
    opportunities: w.opportunities.map((o) => ({ ...o, bids: o.bids.map((b) => ({ ...b })) })),
    projects: w.projects.map((p) => ({ ...p })),
    pendingHires: [...w.pendingHires],
    news: [...w.news],
    log: [...w.log],
  };
}

export function createWorld(seed: number, id = "world-1"): WorldState {
  const rng = new SeededRng(seed);
  // The city emerges from the same economic gravity it will keep running under:
  // grow it from near-zero for ~decades so the player arrives to a mature metro.
  const city = createCityEconomy(seed);
  growInitial(city, 180);
  const world: WorldState = {
    id, rngState: 0, tick: 0, startYear: 2025, economy: createEconomy(rng),
    industries: INDUSTRIES,
    companies: [],
    player: { name: "You", cash: 250_000, debt: 0, loanRate: 3, reputation: 0, connections: 0, properties: [], stakes: [], holdings: [] },
    opportunities: [], projects: [], pendingHires: [],
    news: [],
    log: [{ tick: 0, kind: "arrival", category: "company", message: "You arrive in Port Harlow with $5,000 and no name. The economy is already running without you." }],
    city,
    estate: createEstate(seed),
    inbox: [],
    map: deriveMap(city),
  };
  seedCompanies(world, rng);
  placeCompaniesOnMap(world, rng);
  seedInbox(world, rng, 4);
  world.rngState = rng.state;
  return world;
}

/** Give every company a building in a district that fits its industry. */
function placeCompaniesOnMap(world: WorldState, rng: SeededRng) {
  const ZONES: Record<string, string[]> = {
    consulting: ["downtown", "commercial"],
    software: ["downtown", "commercial"],
    logistics: ["industrial"],
    construction: ["industrial", "commercial"],
  };
  const free = world.map.parcels.filter(
    (p) => p.terrain === "grass" && p.roadClass === "none" && p.buildingLevel > 0 && !p.companyId && !p.landmark,
  );
  const taken = new Set<string>();
  for (const c of world.companies) {
    const zones = ZONES[c.industryId] ?? ["commercial"];
    // Prefer a tall building in a matching zone; fall back to any free lot.
    const pool = free.filter((p) => zones.includes(p.zone) && !taken.has(p.id))
      .sort((a, b) => b.buildingLevel - a.buildingLevel + (rng.next() - 0.5) * 6);
    const parcel = pool[0] ?? free.find((p) => !taken.has(p.id));
    if (!parcel) continue;
    taken.add(parcel.id);
    parcel.companyId = c.id;
    parcel.owner = c.id;
    c.location = { row: parcel.row, col: parcel.col };
  }
}

export const thePlayer = (w: WorldState) => w.player;
/** Rough count of distinct owners — a sense of how many people are out there. */
export const worldScale = (w: WorldState) => ({
  companies: w.companies.length,
  industries: w.industries.length,
  openContracts: w.opportunities.length,
  activeProjects: w.projects.length,
});
