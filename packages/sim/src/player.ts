/**
 * Player actions — Phase 1: DOING BUSINESS, not shopping.
 *
 * You don't buy at a listed price. You research a property under uncertainty,
 * build a relationship with its owner, and make an offer they may accept,
 * counter, reject, or refuse. Leverage via loans. Net worth = cash + holdings − debt.
 */
import type { OfferResponse, Parcel, PlayerAction, WorldState } from "./types";
import { ARCH, evaluateOffer, evaluateStake, financingWilling, keyOf, ownerOf } from "./estate";

const STAKE_FRACTION = 0.25;

export interface ActionResult { ok: boolean; world: WorldState; error?: string; message?: string; note?: string; response?: OfferResponse; counter?: number }
const clampRel = (n: number) => Math.max(0, Math.min(100, n));
const fail = (world: WorldState, error: string): ActionResult => ({ ok: false, world, error });
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function parcelAt(w: WorldState, row: number, col: number): Parcel | undefined {
  if (row < 0 || col < 0 || row >= w.map.rows || col >= w.map.cols) return undefined;
  return w.map.parcels[row * w.map.cols + col];
}
/** A parcel that could change hands (a real lot, not water/road/landmark/civic). */
export function ownable(p: Parcel | undefined): boolean {
  return !!p && p.terrain === "grass" && p.roadClass === "none" && !p.landmark && !p.owner;
}
export const owns = (w: WorldState, row: number, col: number) => w.player.properties.some((x) => x.row === row && x.col === col);

export function holdingsValue(w: WorldState): number {
  let total = 0;
  for (const h of w.player.properties) { const p = parcelAt(w, h.row, h.col); if (p) total += p.value; }
  for (const s of w.player.stakes) { const p = parcelAt(w, s.row, s.col); if (p) total += p.value * s.fraction; }
  return total;
}
export function netWorth(w: WorldState): number { return w.player.cash + holdingsValue(w) - w.player.debt; }

function patch(w: WorldState, p: Partial<WorldState["player"]>): WorldState { return { ...w, player: { ...w.player, ...p } }; }

export function applyAction(world: WorldState, action: PlayerAction): ActionResult {
  const p = world.player;
  switch (action.type) {
    case "research": {
      if (!ownable(parcelAt(world, action.row, action.col))) return fail(world, "Nothing to research here.");
      if (p.cash < 3_000) return fail(world, "Due diligence costs $3,000 — short on cash.");
      world.estate.known[keyOf(action.row, action.col)] = 2;
      return { ok: true, world: patch(world, { cash: p.cash - 3_000 }), message: "Due diligence done — estimate tightened and the owner's condition is clearer." };
    }
    case "contact": {
      if (!ownable(parcelAt(world, action.row, action.col))) return fail(world, "No one to contact here.");
      const r = ownerOf(world, action.row, action.col);
      if (r.archetype === "player") return fail(world, "You own this.");
      r.owner!.relationship = Math.min(100, r.owner!.relationship + 14);
      const k = keyOf(action.row, action.col);
      world.estate.known[k] = Math.max(1, world.estate.known[k] ?? 0);
      return { ok: true, world: { ...world }, message: `You reach out to ${r.name}. ${ARCH[r.owner!.archetype].flavor}` };
    }
    case "offer": {
      const par = parcelAt(world, action.row, action.col);
      if (!ownable(par)) return fail(world, "That isn't for sale.");
      const r = ownerOf(world, action.row, action.col);
      if (r.archetype === "player") return fail(world, "You already own this.");
      if (action.amount <= 0) return fail(world, "Enter an offer amount.");
      if (action.amount > p.cash) return fail(world, "Not enough cash — take a loan first.");
      const res = evaluateOffer(r.owner!, par!.value, action.amount, p.reputation);
      r.owner!.relationship = clampRel(r.owner!.relationship + res.rel);
      if (res.response === "accepted") {
        const w2 = patch(world, { cash: p.cash - action.amount, reputation: Math.min(100, p.reputation + 1), properties: [...p.properties, { row: action.row, col: action.col, purchasePrice: action.amount, tick: world.tick }] });
        return { ok: true, response: "accepted", message: res.message, note: res.note, world: { ...w2, inbox: world.inbox.filter((i) => i.ownerId !== r.id) } };
      }
      return { ok: true, world: { ...world }, response: res.response, counter: res.counter, message: res.message, note: res.note };
    }
    case "offer_financing": {
      const par = parcelAt(world, action.row, action.col);
      if (!ownable(par)) return fail(world, "That isn't for sale.");
      const r = ownerOf(world, action.row, action.col);
      if (r.archetype === "player") return fail(world, "You already own this.");
      if (action.amount <= 0) return fail(world, "Enter an offer amount.");
      const down = Math.round(action.amount * 0.30);
      if (down > p.cash) return fail(world, `Need 30% down (${usd(down)}) in cash.`);
      if (!financingWilling(r.owner!)) return { ok: true, world: { ...world }, response: "not_interested", message: `${r.name} wants an all-cash buyer, not seller financing.` };
      const res = evaluateOffer(r.owner!, par!.value, action.amount, p.reputation);
      const distressBonus = res.response === "accepted" && r.owner!.motivation > 0.7 ? 8 : 0; // you helped them out of a jam
      r.owner!.relationship = clampRel(r.owner!.relationship + res.rel + distressBonus);
      if (res.response === "accepted") {
        const financed = action.amount - down;
        const w2 = patch(world, { cash: p.cash - down, debt: p.debt + financed, reputation: Math.min(100, p.reputation + 1), properties: [...p.properties, { row: action.row, col: action.col, purchasePrice: action.amount, tick: world.tick }] });
        return { ok: true, response: "accepted", message: `${r.name} agrees to seller financing — ${usd(down)} down, ${usd(financed)} carried.`, note: distressBonus ? "They won't forget you helped in a pinch." : res.note, world: { ...w2, inbox: world.inbox.filter((i) => i.ownerId !== r.id) } };
      }
      return { ok: true, world: { ...world }, response: res.response, counter: res.counter, message: res.message, note: res.note };
    }
    case "buy_stake": {
      const par = parcelAt(world, action.row, action.col);
      if (!ownable(par)) return fail(world, "No stake available here.");
      const r = ownerOf(world, action.row, action.col);
      if (r.archetype === "player") return fail(world, "You already own this outright.");
      if (action.amount <= 0) return fail(world, "Enter an offer for the stake.");
      if (action.amount > p.cash) return fail(world, "Not enough cash — take a loan first.");
      const res = evaluateStake(r.owner!, par!.value, action.amount, STAKE_FRACTION, p.reputation);
      r.owner!.relationship = clampRel(r.owner!.relationship + res.rel);
      if (res.response === "accepted") {
        return { ok: true, response: "accepted", message: res.message, note: res.note, world: patch(world, { cash: p.cash - action.amount, reputation: Math.min(100, p.reputation + 1), stakes: [...p.stakes, { row: action.row, col: action.col, fraction: STAKE_FRACTION, basis: action.amount, tick: world.tick }] }) };
      }
      return { ok: true, world: { ...world }, response: res.response, counter: res.counter, message: res.message, note: res.note };
    }
    case "sell": {
      const i = p.properties.findIndex((x) => x.row === action.row && x.col === action.col);
      if (i < 0) return fail(world, "You don't own this.");
      const par = parcelAt(world, action.row, action.col);
      const offer = Math.round((par ? par.value : p.properties[i]!.purchasePrice) * 0.96);
      const props = p.properties.slice(); props.splice(i, 1);
      return { ok: true, message: `A buyer takes it off your hands for ${usd(offer)}.`, world: patch(world, { cash: p.cash + offer, properties: props }) };
    }
    case "take_loan":
      if (action.amount <= 0) return fail(world, "Amount must be positive.");
      return { ok: true, world: patch(world, { cash: p.cash + action.amount, debt: p.debt + action.amount }) };
    case "repay_loan": {
      if (action.amount <= 0) return fail(world, "Amount must be positive.");
      const amt = Math.min(action.amount, p.debt);
      if (amt > p.cash) return fail(world, "Not enough cash.");
      return { ok: true, world: patch(world, { cash: p.cash - amt, debt: p.debt - amt }) };
    }
  }
}
