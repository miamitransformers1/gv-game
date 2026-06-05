/**
 * Core simulation types — INDUSTRY-AGNOSTIC.
 *
 * The engine knows only universal business primitives: companies, employees,
 * opportunities, bids, projects, a market. An "industry" is just a config of
 * numbers (IndustryConfig) layered on top — transformers, construction,
 * software, logistics, etc. are all the same engine with different data.
 *
 * Everything is plain serializable data; the tick/engine functions are pure.
 */

// --- macro economy (a generic backdrop) --------------------------------------

export interface EconomyState {
  interestRate: number;
  inflation: number;
  consumerConfidence: number;
  businessConfidence: number;
  unemployment: number;
  creditAvailability: number;
}

// --- industry = data, not code -----------------------------------------------

export interface IndustryConfig {
  id: string;
  name: string;
  /** Range of fair contract price (what a job is roughly worth). */
  value: [number, number];
  /** Intrinsic cost to deliver, as a fraction of fair price (margin = 1 − this). */
  costRatio: number;
  /** How uncertain delivery cost is (overruns). */
  costVariance: number;
  /** Project execution length, in game-days. */
  duration: [number, number];
  /** How long an opportunity stays open for bids, in game-days. */
  bidWindow: [number, number];
  /** Expected new opportunities per game-day in this industry. */
  opportunityRate: number;
  /** Working capital needed up front, as a fraction of cost. */
  mobilization: number;
}

// --- organizations ------------------------------------------------------------

export type Role =
  | "sales" | "operations" | "purchasing" | "finance"
  | "executive" | "recruiter" | "bizdev";

export interface Employee {
  id: string;
  name: string;
  role: Role;
  /** Hidden true skill, 0–1. The player never sees this directly. */
  competence: number;
  /** Player's current estimate of competence (sharpens with track record). */
  observed: number;
  /** 0–1 — how consistently they deliver (low = volatile outcomes). */
  reliability: number;
  /** 0–1 — appetite for aggressive moves. */
  riskTolerance: number;
  salaryMonthly: number;
  morale: number;
  hiredTick: number;
}

export interface Company {
  id: string;
  name: string;
  /** The person who owns this company (a name in the world). */
  ownerName: string;
  industryId: string;
  owner: "player" | "ai";
  cash: number;
  /** 0–100; affects bid win-odds and opportunity access. */
  reputation: number;
  employees: Employee[];
  wins: number;
  losses: number;
  completed: number;
  /** AI desired margin over cost when bidding (player chooses per bid). */
  aiMargin: number;
  /** Where this company's building sits in the city (set at world creation). */
  location?: { row: number; col: number };
}

/** Something the player owns (a company stake, property, fund, etc.). Empty at start. */
export interface Holding {
  kind: string;
  name: string;
  value: number;
}

/** A parcel of real estate the player owns. */
export interface PropertyHolding { row: number; col: number; purchasePrice: number; tick: number }

/** A minority equity stake the player holds in a property (partnership). */
export interface StakeHolding { row: number; col: number; fraction: number; basis: number; tick: number }

// --- OWNERS: the city is people, not anonymous assets ------------------------

/** An owner's personality — drives how they negotiate. */
export type Archetype = "conservative" | "speculator" | "distressed" | "builder" | "empire" | "family";

/** Facts about an owner that are hidden until the player does research. */
export interface OwnerSecrets { loans?: string; lawsuit?: string; lostCustomer?: string; occupancy?: string; motivation?: string }

export interface Owner {
  id: string;
  name: string;
  archetype: Archetype;
  age: number;
  /** "modest" | "comfortable" | "wealthy" | "very wealthy" */
  wealth: string;
  /** "low" | "steady" | "high" | "ruthless" */
  ambition: string;
  /** Public reputation: "poor" | "average" | "strong". */
  repute: string;
  /** Hidden until researched: "none" | "moderate" | "high" | "very high". */
  debtLevel: string;
  /** Hidden until researched: "low" | "moderate" | "high" | "severe". */
  stress: string;
  /** e.g. "22 yrs in logistics". */
  experience: string;
  /** The WHY — what this person is trying to do right now. */
  goal: string;
  /** Buying power (used when AI owners compete for deals). */
  cash: number;
  /** 0–1 willingness to deal right now (rises with life situations). */
  motivation: number;
  /** 0–100 relationship with the player (built by contact + deals). */
  relationship: number;
  /** A current life situation that may create an opportunity. */
  situation?: string;
  situationType?: string;
  /** Hidden facts revealed by research. */
  secrets: OwnerSecrets;
}

/** An owner reaching out to the PLAYER — the world doesn't wait. */
export interface InboundOpportunity { id: string; ownerId: string; row: number; col: number; kind: string; text: string; tick: number }

/** The ownership layer over the city: who owns what, and what the player knows. */
export interface Estate {
  owners: Owner[];
  /** parcel "row,col" → ownerId override (transfers/AI acquisitions; default owner is clustered & deterministic). */
  byKey: Record<string, string>;
  /** parcel "row,col" → player knowledge level (0 none, 1 contacted, 2 researched). */
  known: Record<string, number>;
}

/** THE PLAYER — a person navigating the economy, not a company. */
export interface PersonState {
  name: string;
  cash: number;
  /** Outstanding loan principal + its annual rate. Leverage. */
  debt: number;
  loanRate: number;
  /** 0–100; the player's personal standing. Starts unknown. */
  reputation: number;
  /** People who'll deal with you. Starts at zero. */
  connections: number;
  /** Real estate the player owns (valued live by the economy). */
  properties: PropertyHolding[];
  /** Minority equity stakes / partnerships the player holds. */
  stakes: StakeHolding[];
  /** Other holdings (companies…) — later. */
  holdings: Holding[];
}

// --- the deal pipeline (everything takes time + is uncertain) -----------------

export interface Bid {
  companyId: string;
  price: number;
}

export interface Opportunity {
  id: string;
  industryId: string;
  client: string;
  /** Fair/market price shown to players (true cost is uncertain). */
  estValue: number;
  /** Hidden intrinsic cost to deliver. */
  baseCost: number;
  durationDays: number;
  openedTick: number;
  closesTick: number;
  bids: Bid[];
  resolved: boolean;
}

export interface Project {
  id: string;
  companyId: string;
  client: string;
  industryId: string;
  price: number;
  baseCost: number;
  startedTick: number;
  completesTick: number;
}

/** A hire in progress — hiring takes time and the result is uncertain. */
export interface PendingHire {
  id: string;
  companyId: string;
  role: Role;
  readyTick: number;
  fee: number;
  // the candidate that will arrive (hidden qualities)
  name: string;
  competence: number;
  reliability: number;
  riskTolerance: number;
  salaryMonthly: number;
}

// --- world --------------------------------------------------------------------

export interface NewsItem { tick: number; headline: string; sentiment: number }

export interface GameEvent {
  tick: number;
  kind: string;
  message: string;
  /** Feed styling: "contract" | "deal" | "market" | "company" | "fund" | "bankruptcy" | … */
  category?: string;
  companyId?: string;
  good?: boolean;
}

export interface WorldState {
  id: string;
  rngState: number;
  tick: number;
  startYear: number;
  economy: EconomyState;
  industries: IndustryConfig[];
  companies: Company[];
  /** THE PLAYER — a person, not a company. */
  player: PersonState;
  opportunities: Opportunity[];
  projects: Project[];
  pendingHires: PendingHire[];
  news: NewsItem[];
  /** Recent events (the emergent story), newest first. */
  log: GameEvent[];
  /** The LIVE tile-economy (economic gravity) the city emerges from. */
  city: CityEconomy;
  /** Who owns what + what the player knows (the city is people). */
  estate: Estate;
  /** Owners actively approaching the player with deals. */
  inbox: InboundOpportunity[];
  /** A derived visual snapshot of the city, refreshed as the economy evolves. */
  map: CityMap;
}

// --- player actions (intents) -------------------------------------------------

export type PlayerAction =
  | { type: "research"; row: number; col: number }
  | { type: "contact"; row: number; col: number }
  | { type: "offer"; row: number; col: number; amount: number }
  | { type: "offer_financing"; row: number; col: number; amount: number }
  | { type: "buy_stake"; row: number; col: number; amount: number }
  | { type: "sell"; row: number; col: number }
  | { type: "take_loan"; amount: number }
  | { type: "repay_loan"; amount: number };

/** The outcome of a negotiation offer. */
export type OfferResponse = "accepted" | "rejected" | "counter" | "not_interested" | "come_back_later" | "partnership" | "board_approval";

export type PlayerInput = PlayerAction;

// --- the city (a SECONDARY visual layer; emerges from the economy later) ------

export type ZoneType = "downtown" | "commercial" | "industrial" | "residential" | "undeveloped";
export type Terrain = "grass" | "water" | "forest" | "farm" | "mountain" | "beach" | "park" | "tarmac";
export type RoadClass = "none" | "local" | "arterial" | "highway" | "rail";
export type Landmark = "runway" | "terminal" | "crane" | "stadium" | "dock";

export interface Parcel {
  id: string; row: number; col: number;
  terrain: Terrain; zone: ZoneType; roadClass: RoadClass;
  buildingLevel: number; value: number;
  landmark?: Landmark; companyId?: string; owner?: string;
}
export interface District { name: string; col: number; row: number }
/** A derived visual SNAPSHOT of the city for the renderer. */
export interface CityMap { name: string; cols: number; rows: number; parcels: Parcel[]; districts: District[] }

export type Seg = [number, number, number, number];
/** The LIVE tile-economy the city continuously emerges from (economic gravity). */
export interface CityEconomy {
  cols: number; rows: number; step: number; seed: number;
  terrain: Terrain[]; water: Uint8Array; developable: Uint8Array;
  accHwy: Float32Array; accRail: Float32Array; accPort: Float32Array; accAir: Float32Array; amenity: Float32Array;
  LV: Float32Array; DEV: Float32Array; USE: Int8Array;
  /** Handcrafted landmarks per tile: 0 none,1 runway,2 terminal,3 crane,4 dock. */
  landmark: Int8Array;
  hwy: Seg[]; rail: Seg[]; port: { col: number; row: number }; airport: { col: number; row: number; w: number; h: number };
}
