/**
 * THE CITY IS PEOPLE — owners with lives, goals, fears, and secrets.
 *
 * Every parcel belongs to a person who has an age, wealth, ambition, debt,
 * stress, and a GOAL — a reason they might (or might not) deal. You discover
 * their situation, research what they're hiding, build a relationship, and
 * negotiate in their voice. Owners also come to YOU when they need capital,
 * partners, or an exit. Rivals chase the same deals. The output is stories.
 */
import type { Archetype, Estate, GameEvent, InboundOpportunity, OfferResponse, Owner, OwnerSecrets, Parcel, WorldState } from "./types";
import { SeededRng } from "./rng";

const FIRST = ["Michael", "Sofia", "David", "Elena", "James", "Maria", "Robert", "Aisha", "Daniel", "Carla", "Frank", "Nina", "Victor", "Grace", "Hassan", "Linda", "Omar", "Patricia", "Andre", "Rosa", "Tomas", "Ivy", "Marcus", "Lena", "Paul", "Diana", "George", "Yusuf", "Helen", "Raj", "Taylor", "Bianca"];
const LAST = ["Rivera", "Castellano", "Whitfield", "Okafor", "Delgado", "Hartman", "Nguyen", "Abadi", "Brennan", "Vargas", "Sterling", "Petrov", "Goldman", "Salazar", "Hughes", "Marchetti", "Khoury", "Donnelly", "Park", "Russo", "Tanaka", "Beaumont", "Ferreira", "Lindqvist", "Mancuso", "Ellison", "Cohen", "Ortega", "Bishop", "Vance", "Chen", "Adeyemi"];
const INDUSTRIES = ["logistics", "real estate", "retail", "manufacturing", "hospitality", "construction", "shipping", "finance", "import/export", "property management"];

interface Arch { label: string; baseMot: number; premium: number; cash: number; willing: number; flavor: string }
export const ARCH: Record<Archetype, Arch> = {
  conservative: { label: "Conservative", baseMot: 0.07, premium: 1.14, cash: 3_000_000, willing: 0.0, flavor: "Holds for the long term and wants all-cash." },
  speculator: { label: "Speculator", baseMot: 0.30, premium: 1.20, cash: 6_000_000, willing: 0.18, flavor: "Always weighing offers — wants top dollar." },
  distressed: { label: "Distressed", baseMot: 0.66, premium: 0.97, cash: 600_000, willing: 0.25, flavor: "Needs liquidity. Open to a deal." },
  builder: { label: "Builder / Developer", baseMot: 0.28, premium: 1.08, cash: 9_000_000, willing: 0.16, flavor: "Prefers partnerships and development plays." },
  empire: { label: "Empire Builder", baseMot: 0.34, premium: 1.10, cash: 22_000_000, willing: 0.14, flavor: "Aggressively acquires — rarely a seller." },
  family: { label: "Family Legacy", baseMot: 0.05, premium: 1.28, cash: 4_000_000, willing: 0.0, flavor: "Emotional attachment. Needs a premium." },
};
const ARCH_WEIGHTS: [Archetype, number][] = [["conservative", 38], ["family", 16], ["builder", 12], ["speculator", 12], ["empire", 8], ["distressed", 14]];

interface Sit { type: string; text: string; goal: string; mot: number }
const SITUATIONS: Sit[] = [
  { type: "retiring", text: "Owner is retiring and looking to wind down.", goal: "Retire and cash out", mot: 0.5 },
  { type: "lost_contract", text: "Lost a major shipping contract.", goal: "Replace lost revenue", mot: 0.55 },
  { type: "family_dispute", text: "Family dispute over the estate.", goal: "Settle a family dispute", mot: 0.45 },
  { type: "bankruptcy", text: "Quietly facing bankruptcy.", goal: "Avoid bankruptcy", mot: 0.85 },
  { type: "divorce", text: "Going through a costly divorce.", goal: "Fund a divorce settlement", mot: 0.5 },
  { type: "capital_need", text: "Needs capital for another venture.", goal: "Free up capital for a new venture", mot: 0.45 },
  { type: "rezoning", text: "Parcel may be rezoned for higher use.", goal: "Maximize value before rezoning", mot: 0.2 },
  { type: "overleveraged", text: "Overleveraged after a rate spike.", goal: "Refinance or sell to cut debt", mot: 0.62 },
  { type: "lawsuit", text: "Tangled in a costly lawsuit.", goal: "Raise cash for legal bills", mot: 0.5 },
  { type: "health", text: "Health issues are forcing a step back.", goal: "Step back for health reasons", mot: 0.55 },
];

function hash(a: number, b: number, s: number): number { let h = Math.imul(a * 73856093 ^ b * 19349663 ^ s * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
export const keyOf = (row: number, col: number) => `${row},${col}`;
const pick = <T,>(rng: SeededRng, arr: T[]): T => arr[(rng.next() * arr.length) | 0]!;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const baselineGoal = (a: Archetype) => a === "empire" ? "Acquire competitors" : a === "builder" ? "Find development partners" : a === "speculator" ? "Sell at the top" : a === "family" ? "Keep it in the family" : a === "distressed" ? "Raise cash quickly" : "Hold and collect income";

function makeSecrets(rng: SeededRng, o: Owner): OwnerSecrets {
  const s: OwnerSecrets = {};
  s.loans = o.debtLevel === "very high" ? "Heavily leveraged — est. 85% LTV, a balloon payment looms." : o.debtLevel === "high" ? "Carrying real debt (~65% LTV)." : o.debtLevel === "moderate" ? "Modest leverage (~40% LTV)." : "Owns it nearly free and clear.";
  if (rng.next() < 0.28) s.lawsuit = "Pending lawsuit from a former partner.";
  if (o.situationType === "lost_contract") s.lostCustomer = "Recently lost its largest customer (~40% of revenue).";
  s.occupancy = `${(60 + rng.next() * 38) | 0}% occupancy${rng.next() < 0.4 ? ", and slipping" : ""}.`;
  s.motivation = o.motivation > 0.7 ? `Privately, ${o.name.split(" ")[0]} needs to close fast — cash is tight.` : o.motivation > 0.45 ? "Would move on the right structure, but isn't desperate." : "No real pressure to sell.";
  return s;
}

export function createEstate(seed: number, count = 220): Estate {
  const rng = new SeededRng(seed ^ 0x51517);
  const totW = ARCH_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  const owners: Owner[] = [];
  for (let i = 0; i < count; i++) {
    let r = rng.next() * totW, arch: Archetype = "conservative";
    for (const [a, w] of ARCH_WEIGHTS) { if ((r -= w) <= 0) { arch = a; break; } }
    const base = ARCH[arch];
    const debtLevel = arch === "distressed" ? (rng.next() < 0.6 ? "very high" : "high") : arch === "builder" || arch === "empire" ? (rng.next() < 0.5 ? "high" : "moderate") : arch === "speculator" ? "moderate" : rng.next() < 0.3 ? "moderate" : "none";
    const o: Owner = {
      id: `own-${i}`,
      name: `${pick(rng, FIRST)} ${pick(rng, LAST)}`,
      archetype: arch,
      age: 34 + ((rng.next() * 45) | 0),
      wealth: arch === "empire" ? "very wealthy" : arch === "builder" || arch === "speculator" ? "wealthy" : arch === "distressed" ? "modest" : "comfortable",
      ambition: arch === "empire" ? "ruthless" : arch === "speculator" || arch === "builder" ? "high" : arch === "family" ? "low" : arch === "distressed" ? "steady" : "steady",
      repute: rng.next() < 0.2 ? "poor" : rng.next() < 0.75 ? "average" : "strong",
      debtLevel,
      stress: debtLevel === "very high" ? "severe" : debtLevel === "high" ? "high" : rng.next() < 0.4 ? "moderate" : "low",
      experience: `${(10 + rng.next() * 32) | 0} yrs in ${pick(rng, INDUSTRIES)}`,
      goal: baselineGoal(arch),
      cash: Math.round(base.cash * (0.5 + rng.next())),
      motivation: Math.min(1, base.baseMot + rng.next() * 0.15),
      relationship: 0,
      secrets: {},
    };
    if (rng.next() < (arch === "distressed" ? 0.7 : 0.12)) {
      const s = pick(rng, SITUATIONS);
      o.situation = s.text; o.situationType = s.type; o.goal = s.goal; o.motivation = Math.min(1, o.motivation + s.mot);
      if (s.type === "bankruptcy" || s.type === "overleveraged") { o.stress = "severe"; o.debtLevel = "very high"; }
    }
    o.secrets = makeSecrets(rng, o);
    owners.push(o);
  }
  return { owners, byKey: {}, known: {} };
}

export function ownerOf(w: WorldState, row: number, col: number): { id: string; name: string; archetype: Archetype | "player"; owner?: Owner } {
  if (w.player.properties.some((p) => p.row === row && p.col === col)) return { id: "player", name: "You", archetype: "player" };
  const ov = w.estate.byKey[keyOf(row, col)];
  if (ov) { const o = w.estate.owners.find((x) => x.id === ov); if (o) return { id: o.id, name: o.name, archetype: o.archetype, owner: o }; }
  const idx = Math.floor(hash(Math.floor(col / 6), Math.floor(row / 6), w.city.seed) * w.estate.owners.length) % w.estate.owners.length;
  const o = w.estate.owners[idx]!;
  return { id: o.id, name: o.name, archetype: o.archetype, owner: o };
}

export function valuation(w: WorldState, parcel: Parcel): { lo: number; hi: number; known: number } {
  const k = w.estate.known[keyOf(parcel.row, parcel.col)] ?? 0;
  const spread = k >= 2 ? 0.08 : k >= 1 ? 0.18 : 0.34;
  return { lo: Math.round(parcel.value * (1 - spread)), hi: Math.round(parcel.value * (1 + spread)), known: k };
}

export interface ParcelView {
  parcel: Parcel; isPlayer: boolean; archetype: Archetype | "player";
  ownerName: string; age: number; archetypeLabel: string; wealth: string; ambition: string; repute: string; experience: string;
  goal: string; debtLevel: string; stress: string; secrets: OwnerSecrets | null;
  ownershipType: string; status: string; value: { lo: number; hi: number; known: number };
  news: string; opportunity: string; relationship: number; known: number;
}
export function parcelView(w: WorldState, parcel: Parcel): ParcelView {
  const r = ownerOf(w, parcel.row, parcel.col); const o = r.owner;
  const known = w.estate.known[keyOf(parcel.row, parcel.col)] ?? 0;
  const occupied = parcel.buildingLevel > 0;
  if (r.archetype === "player") {
    return { parcel, isPlayer: true, archetype: "player", ownerName: "You", age: 0, archetypeLabel: "You", wealth: "", ambition: "", repute: "", experience: "", goal: "", debtLevel: "", stress: "", secrets: null, ownershipType: "You", status: occupied ? "Yours" : "Your land", value: valuation(w, parcel), news: "", opportunity: "You own this.", relationship: 0, known };
  }
  const motivated = !!o && o.motivation > 0.45;
  return {
    parcel, isPlayer: false, archetype: r.archetype,
    ownerName: r.name, age: o!.age, archetypeLabel: ARCH[r.archetype as Archetype].label, wealth: o!.wealth, ambition: o!.ambition, repute: o!.repute, experience: o!.experience,
    goal: known >= 1 ? o!.goal : "Unknown — talk to them",
    debtLevel: known >= 2 ? o!.debtLevel : "Unknown", stress: known >= 1 ? o!.stress : "Unknown",
    secrets: known >= 2 ? o!.secrets : null,
    ownershipType: r.archetype === "family" ? "Family-owned" : r.archetype === "empire" || r.archetype === "builder" ? "Corporate / Private" : "Private",
    status: !occupied ? "Vacant land (held)" : parcel.zone === "industrial" ? "Owner-occupied · operating" : parcel.zone === "residential" ? "Tenant-occupied" : "Leased",
    value: valuation(w, parcel),
    news: o!.situation ?? (occupied ? "No notable news." : "Undeveloped land, held long-term."),
    opportunity: motivated ? (o!.motivation > 0.65 ? "Under real pressure — a deal is possible." : "May entertain an offer.") : "Shows no interest in selling.",
    relationship: o!.relationship, known,
  };
}

export interface OfferResult { response: OfferResponse; counter?: number; message: string; note?: string; rel: number }

/** Negotiate a purchase — owner answers in their own voice, factoring personality,
 *  situation, the player's reputation, rivals, and (for corporates) the board. */
export function evaluateOffer(o: Owner, trueValue: number, amount: number, reputation = 0): OfferResult {
  const a = ARCH[o.archetype]; const first = o.name.split(" ")[0];
  const willing = o.motivation + o.relationship / 220 + a.willing + reputation / 220;
  const reservation = Math.round(trueValue * a.premium * (1 - o.motivation * 0.16) * (1 - o.relationship / 1400) * (1 - reputation / 2600));
  if (amount < reservation * 0.7) {
    return { response: "rejected", rel: -8, message: `${o.name}: "${o.archetype === "family" ? "That's almost insulting for what this means to us." : "That's not a serious number."}"`, note: "A lowball cost you some goodwill." };
  }
  if (willing < 0.30) {
    if (o.archetype === "family") return { response: "not_interested", rel: 0, message: `${o.name}: "This has been in my family for years. It isn't for sale."` };
    if (o.archetype === "empire" || o.archetype === "builder") return { response: "partnership", rel: 1, message: `${o.name}: "I'm not a seller — but I'd talk about a partnership."` };
    if (o.relationship < 12) return { response: "come_back_later", rel: 2, message: `${o.name}: "I don't really know you. Let's talk first."` };
    return { response: "not_interested", rel: 0, message: `${o.name}: "Not interested right now."` };
  }
  const rival = o.motivation > 0.62 ? Math.round(reservation * 1.06) : 0; // hot deals draw rivals
  if (amount >= reservation) {
    if (rival && amount < rival) return { response: "counter", counter: rival, rel: 1, message: `${o.name}: "I have another interested party at ${usd(rival)}."`, note: "Beat their number or change the structure." };
    if ((o.archetype === "empire" || o.archetype === "builder") && o.relationship < 25) return { response: "board_approval", rel: 2, message: `${o.name}: "I'm open to it, but my board has to sign off on a sale this size."`, note: "Build the relationship, then come back." };
    const note = o.motivation > 0.7 ? `"${first} here — I can move fast if you can."` : o.archetype === "distressed" ? `"I'd take seller financing if it speeds things up."` : undefined;
    return { response: "accepted", rel: 12, message: `${o.name} accepts your offer.`, note };
  }
  const note = o.situationType === "bankruptcy" || o.situationType === "overleveraged" ? `"That's below what I need to clear my debts."` : a.label === "Speculator" ? `"You'll have to do better."` : undefined;
  return { response: "counter", counter: reservation, rel: 2, message: `${o.name} counters at ${usd(reservation)}.`, note };
}

export function financingWilling(o: Owner): boolean {
  if (o.archetype === "conservative" || o.archetype === "family") return o.motivation > 0.7;
  return true;
}

export function evaluateStake(o: Owner, trueValue: number, amount: number, fraction: number, reputation = 0): OfferResult {
  const a = ARCH[o.archetype];
  const stakeBoost = o.archetype === "builder" ? 0.45 : o.archetype === "family" ? 0.0 : 0.25;
  const willing = o.motivation + o.relationship / 220 + a.willing + reputation / 220 + stakeBoost;
  const reservation = Math.round(fraction * trueValue * a.premium * 1.05 * (1 - o.motivation * 0.10));
  if (willing < 0.30) {
    if (o.archetype === "family") return { response: "not_interested", rel: 0, message: `${o.name}: "I don't take partners in family assets."` };
    return { response: "not_interested", rel: 0, message: `${o.name} isn't looking for partners right now.` };
  }
  if (amount >= reservation) return { response: "accepted", rel: 10, message: `${o.name} takes you on as a ${Math.round(fraction * 100)}% partner.`, note: o.archetype === "builder" ? `"Glad to have a partner with capital."` : undefined };
  if (amount >= reservation * 0.9) return { response: "counter", counter: reservation, rel: 2, message: `${o.name} wants ${usd(reservation)} for the ${Math.round(fraction * 100)}% stake.` };
  return { response: "rejected", rel: -4, message: `${o.name}: "That undervalues the stake."` };
}

function findParcelOf(w: WorldState, ownerId: string, rng: SeededRng): { row: number; col: number } | null {
  for (let t = 0; t < 140; t++) {
    const p = w.map.parcels[(rng.next() * w.map.parcels.length) | 0]!;
    if (p.terrain !== "grass" || p.roadClass !== "none" || p.landmark || p.owner) continue;
    if (ownerOf(w, p.row, p.col).id === ownerId) return { row: p.row, col: p.col };
  }
  return null;
}

const INBOUND_KIND: Record<string, string> = { bankruptcy: "seeking emergency financing", overleveraged: "looking to refinance or sell", lost_contract: "quietly selling assets", retiring: "preparing for retirement", capital_need: "raising capital", divorce: "needs to liquidate", health: "stepping back and selling", lawsuit: "raising cash for legal bills", family_dispute: "looking to settle and sell" };

/** Seed a few inbound opportunities so owners are already approaching at game start. */
export function seedInbox(w: WorldState, rng: SeededRng, count: number): void {
  for (let i = 0; i < count * 6 && w.inbox.length < count; i++) {
    const hot = w.estate.owners.filter((o) => o.motivation > 0.6 && o.situationType && INBOUND_KIND[o.situationType] && !w.inbox.some((x) => x.ownerId === o.id));
    if (!hot.length) break;
    const o = pick(rng, hot); const loc = findParcelOf(w, o.id, rng);
    if (loc) w.inbox.unshift({ id: `in-seed-${o.id}`, ownerId: o.id, row: loc.row, col: loc.col, kind: o.situationType!, text: `${o.name} is ${INBOUND_KIND[o.situationType!]}.`, tick: 0 });
  }
}

/** Per-tick: situations arise & fade, owners APPROACH the player, rivals compete. */
export function tickEstate(w: WorldState, rng: SeededRng, log: GameEvent[]): void {
  const owners = w.estate.owners;
  if (rng.next() < 0.16) {
    const o = pick(rng, owners);
    if (!o.situation && o.archetype !== "empire") {
      const s = pick(rng, SITUATIONS);
      o.situation = s.text; o.situationType = s.type; o.goal = s.goal; o.motivation = Math.min(1, o.motivation + s.mot);
      if (s.type === "bankruptcy" || s.type === "overleveraged") o.stress = "severe";
      o.secrets.motivation = o.motivation > 0.7 ? `Privately, ${o.name.split(" ")[0]} needs to close fast — cash is tight.` : o.secrets.motivation;
      log.unshift({ tick: w.tick, kind: "situation", category: "deal", message: `${o.name} (${ARCH[o.archetype].label}): ${s.text}` });
    }
  }
  // OWNERS APPROACH THE PLAYER — the world doesn't wait
  if (rng.next() < 0.18 && w.inbox.length < 8) {
    const hot = owners.filter((o) => o.motivation > 0.6 && o.situationType && INBOUND_KIND[o.situationType] && !w.inbox.some((i) => i.ownerId === o.id));
    if (hot.length) {
      const o = pick(rng, hot); const loc = findParcelOf(w, o.id, rng);
      if (loc) {
        const verb = INBOUND_KIND[o.situationType!]!;
        const item: InboundOpportunity = { id: `in-${w.tick}-${o.id}`, ownerId: o.id, row: loc.row, col: loc.col, kind: o.situationType!, text: `${o.name} is ${verb}.`, tick: w.tick };
        w.inbox.unshift(item);
        log.unshift({ tick: w.tick, kind: "inbound", category: "deal", message: `📨 ${o.name} reached out: ${verb}.` });
      }
    }
  }
  // cool-off + prune dead inbound
  if (w.tick % 30 === 0) {
    for (const o of owners) { o.motivation = Math.max(ARCH[o.archetype].baseMot, o.motivation - 0.03); if (o.motivation < 0.35) { o.situation = undefined; o.situationType = undefined; o.goal = baselineGoal(o.archetype); } }
    w.inbox = w.inbox.filter((i) => { const o = owners.find((x) => x.id === i.ownerId); return o && o.motivation > 0.3 && w.tick - i.tick < 540; });
  }
  // COMPETITION — a rival acquires a motivated owner's parcel
  if (rng.next() < 0.18) {
    for (let tries = 0; tries < 6; tries++) {
      const p = w.map.parcels[(rng.next() * w.map.parcels.length) | 0]!;
      if (p.terrain !== "grass" || p.roadClass !== "none" || p.landmark || p.owner) continue;
      const k = keyOf(p.row, p.col);
      if (w.estate.byKey[k] || w.player.properties.some((x) => x.row === p.row && x.col === p.col)) continue;
      const seller = ownerOf(w, p.row, p.col).owner; if (!seller || seller.motivation < 0.5) continue;
      const buyer = owners.find((o) => (o.archetype === "empire" || o.archetype === "builder") && o.cash > p.value) ?? owners[0]!;
      w.estate.byKey[k] = buyer.id; seller.motivation = Math.max(ARCH[seller.archetype].baseMot, seller.motivation - 0.4);
      w.inbox = w.inbox.filter((i) => i.ownerId !== seller.id);
      const watched = (w.estate.known[k] ?? 0) > 0;
      log.unshift({ tick: w.tick, kind: "acquisition", category: "company", message: `${buyer.name} acquired ${seller.name}'s ${p.zone === "industrial" ? "warehouse" : p.zone === "downtown" ? "tower" : "property"}${watched ? " — a deal you were watching." : "."}` });
      break;
    }
  }
}
