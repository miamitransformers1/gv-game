/**
 * Headless proof of SLICE 1 — "the world you enter."
 *
 * The player does nothing. We just advance time and watch the living economy:
 * other companies winning contracts, acquiring each other, raising funds, land
 * moving, ventures launching and going bust. The point: the world runs without
 * you, and it should already feel alive and crowded.
 *
 *   npm run sim            # 30 game-days, seed 42
 */
import { createWorld, tick, thePlayer, worldScale } from "./index";
import type { WorldState } from "./index";

const days = Number(process.argv[2] ?? 30);
const seed = Number(process.argv[3] ?? 42);
let w: WorldState = createWorld(seed);
const s = worldScale(w);

console.log(`\n=== Port Harlow — you just arrived (seed ${seed}) ===`);
console.log(`You: $${thePlayer(w).cash.toLocaleString()}, no reputation, no holdings, no connections.`);
console.log(`The world: ${s.companies} companies across ${s.industries} industries, already bidding and dealing.\n`);
console.log(`--- the world moves, whether you act or not ---\n`);

for (let d = 0; d < days; d++) {
  const res = tick(w);
  w = res.next;
  for (const e of res.events) {
    console.log(`  day ${String(w.tick).padStart(2)} · [${(e.category ?? "").padEnd(10)}] ${e.message}`);
  }
}

const s2 = worldScale(w);
console.log(`\n=== After ${days} days you still own nothing ===`);
console.log(`Meanwhile: ${s2.activeProjects} projects underway, ${s2.openContracts} contracts open for bid right now.`);
console.log(`The question the world is asking you: how do you make money?\n`);
