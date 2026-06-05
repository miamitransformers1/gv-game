/**
 * A HANDCRAFTED metropolitan region — fictional, inspired by Miami's urban &
 * economic structure (not a 1:1 map). The macro-structure is deliberately
 * placed; the economic-gravity engine then POPULATES it so it feels evolved:
 *
 *   • Biscayne-style BAY between the mainland and a barrier island, with bay
 *     islands, a river, inlets, and open ocean to the east. Water defines it.
 *   • A downtown/Brickell FINANCIAL CORE on the mainland bayfront at the river
 *     mouth — the most valuable land, where the skyline emerges.
 *   • A big container PORT on a man-made island in the bay (PortMiami-style),
 *     reached by a causeway.
 *   • A major AIRPORT inland to the west with multiple runways.
 *   • An INDUSTRIAL/LOGISTICS belt strung along the rail + expressway between
 *     airport and port.
 *   • CAUSEWAYS/bridges crossing the bay; an expressway + beltway skeleton.
 *   • Everglades wetland/farmland on the far west edge (the growth frontier).
 *
 * Port, airport, downtown, and the industrial belt are sized LARGE — each able
 * to hold hundreds–thousands of companies later. Optimized for urban structure,
 * not graphics.
 */
import type { CityEconomy, CityMap, District, Parcel, RoadClass, Seg, Terrain } from "./types";

const W = 240, H = 160, N = W * H;
const IDX = (c: number, r: number) => r * W + c;
const USE_NONE = 0, USE_OFFICE = 1, USE_RETAIL = 2, USE_IND = 3, USE_RES = 4;
const LM_RUNWAY = 1, LM_TERMINAL = 2, LM_CRANE = 3, LM_DOCK = 4;

function hash2(x: number, y: number, s: number): number { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
const smooth = (t: number) => t * t * (3 - 2 * t);
function vnoise(x: number, y: number, s: number): number { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); const u = smooth(xf), v = smooth(yf); return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; }
function fbm(x: number, y: number, s: number): number { let val = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { val += a * vnoise(x * f, y * f, s + i); f *= 2; a *= 0.5; } return val; }
function distSeg(px: number, py: number, S: Seg): number { const [ax, ay, bx, by] = S; const dx = bx - ax, dy = by - ay; const l2 = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + t * dx), py - (ay + t * dy)); }
function blur(src: Float32Array, rad: number): Float32Array {
  const tmp = new Float32Array(N), out = new Float32Array(N);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { let s = 0, n = 0; for (let d = -rad; d <= rad; d++) { const cc = c + d; if (cc >= 0 && cc < W) { s += src[r * W + cc]; n++; } } tmp[r * W + c] = s / n; }
  for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) { let s = 0, n = 0; for (let d = -rad; d <= rad; d++) { const rr = r + d; if (rr >= 0 && rr < H) { s += tmp[rr * W + c]; n++; } } out[r * W + c] = s / n; }
  return out;
}

export function createCityEconomy(seed: number): CityEconomy {
  const terrain = new Array<Terrain>(N).fill("grass");
  const water = new Uint8Array(N), developable = new Uint8Array(N), landmark = new Int8Array(N);
  const accHwy = new Float32Array(N), accRail = new Float32Array(N), accPort = new Float32Array(N), accAir = new Float32Array(N), amenity = new Float32Array(N);

  // --- handcrafted geography (fractions of W/H) ---
  const mainShore = (r: number) => 0.66 + (fbm(r * 0.05, 3, seed) - 0.5) * 0.045;     // mainland east coastline
  const barrierW = (r: number) => 0.80 + (fbm(r * 0.06, 8, seed) - 0.5) * 0.03;        // barrier island (Miami Beach) west edge
  const barrierE = (r: number) => 0.865 + (fbm(r * 0.06, 9, seed) - 0.5) * 0.02;       // ocean edge
  const inlet = (fr: number) => Math.abs(fr - 0.30) < 0.025 || Math.abs(fr - 0.63) < 0.025; // gaps in the barrier (Government Cut etc.)
  const bayIslands = [[0.705, 0.40, 2.4], [0.725, 0.455, 2.2], [0.69, 0.55, 2.6]];      // luxury bay islands (Star/Venetian-style)
  const portIsland = (fc: number, fr: number) => fc > 0.685 && fc < 0.755 && fr > 0.43 && fr < 0.505; // PortMiami island
  const riverRow = (fc: number) => 0.52 + Math.sin(fc * 14) * 0.02 + (fbm(fc * 6, 71, seed) - 0.5) * 0.03; // Miami River

  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = IDX(c, r), fc = c / W, fr = r / H;
    let t: Terrain = "grass";
    if (portIsland(fc, fr) || bayIslands.some(([x, y, rad]) => Math.hypot((fc - x) * W, (fr - y) * H) < rad)) {
      t = "grass"; // man-made / bay islands stay land
    } else if (fc > barrierE(r)) t = "water";                                          // open ocean
    else if (fc > barrierW(r)) t = inlet(fr) ? "water" : "grass";                       // barrier island (with inlets)
    else if (fc > mainShore(r)) t = "water";                                            // the bay
    else if (Math.abs(fr - riverRow(fc)) < 0.012 && fc > 0.16) t = "water";             // the river
    else if (fc < 0.10) t = "forest";                                                   // Everglades wetland (frontier)
    else if (fc < 0.17 && fbm(c * 0.08, r * 0.08, seed + 3) > 0.5) t = "farm";          // agricultural fringe
    else if (fbm(c * 0.06 + 40, r * 0.06, seed + 5) > 0.74) t = "forest";               // scattered green
    terrain[i] = t;
    if (t === "water") water[i] = 1;
  }

  // --- handcrafted infrastructure ---
  const airport = { col: Math.round(W * 0.42), row: Math.round(H * 0.43), w: Math.round(W * 0.17), h: Math.round(H * 0.13) };
  const port = { col: Math.round(W * 0.72), row: Math.round(H * 0.47) };
  const dt = { col: Math.round(W * 0.64), row: Math.round(H * 0.49) }; // downtown/Brickell anchor (mainland bayfront)
  const hwy: Seg[] = [
    [W * 0.62, 0, W * 0.62, H],                       // I-95 (coastal N–S)
    [W * 0.30, 0, W * 0.32, H],                       // Palmetto / turnpike beltway (N–S, west)
    [W * 0.34, H * 0.45, W * 0.64, H * 0.46],         // Dolphin Expwy (E–W, airport → downtown)
    [W * 0.64, H * 0.46, W * 0.865, H * 0.46],        // …continuing as a causeway across the bay
    [W * 0.64, H * 0.30, W * 0.865, H * 0.305],       // north causeway (mainland → barrier island)
    [W * 0.64, H * 0.62, W * 0.865, H * 0.625],       // south causeway
    [0, H * 0.18, W * 0.80, H * 0.19],                // north expressway (E–W)
    [0, H * 0.80, W * 0.66, H * 0.80],                // south expressway (E–W)
    [W * 0.62, H * 0.46, W * 0.72, H * 0.47],         // port access spur
  ];
  const rail: Seg[] = [
    [port.col, port.row, W * 0.42, H * 0.54],         // port → industrial belt
    [W * 0.42, H * 0.54, W * 0.14, H * 0.58],         // …continuing west (freight)
  ];

  const econ: CityEconomy = { cols: W, rows: H, step: 0, seed, terrain, water, developable, accHwy, accRail, accPort, accAir, amenity, LV: new Float32Array(N), DEV: new Float32Array(N), USE: new Int8Array(N), landmark, hwy, rail, port, airport };

  // developable + amenity (waterfront is the prize: bay/ocean/island/river adjacency)
  const inAirport = (c: number, r: number) => Math.abs(c - airport.col) <= airport.w / 2 && Math.abs(r - airport.row) <= airport.h / 2;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = IDX(c, r);
    developable[i] = (!water[i] && terrain[i] !== "forest" && !inAirport(c, r)) ? 1 : 0;
    let nw = 0; for (let dr = -3; dr <= 3 && !nw; dr++) for (let dc = -3; dc <= 3; dc++) { const cc = c + dc, rr = r + dr; if (cc >= 0 && cc < W && rr >= 0 && rr < H && water[IDX(cc, rr)]) { nw = 1; break; } }
    amenity[i] = nw ? 0.8 : (terrain[i] === "farm" ? 0.1 : 0);
  }
  recomputeAccess(econ);

  // --- bake the AIRPORT (fixed, large) ---
  const a = airport, r0 = a.row - (a.h >> 1), c0 = a.col - (a.w >> 1);
  for (let r = r0; r < r0 + a.h; r++) for (let c = c0; c < c0 + a.w; c++) { const i = IDX(c, r); if (water[i]) continue; terrain[i] = "tarmac"; developable[i] = 0; landmark[i] = 0; }
  for (const rr of [r0 + 3, r0 + 6, r0 + 9]) for (let c = c0 + 2; c < c0 + a.w - 2; c++) { const i = IDX(c, rr); if (terrain[i] === "tarmac") landmark[i] = LM_RUNWAY; }       // runways
  for (let c = c0 + 4; c < c0 + a.w - 4; c += 5) { const i = IDX(c, r0 + a.h - 2); if (terrain[i] === "tarmac") { landmark[i] = LM_TERMINAL; econ.DEV[i] = 0.5; econ.USE[i] = USE_OFFICE; developable[i] = 0; } } // terminals

  // --- bake the PORT (fixed, large container terminal on the island) ---
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const fc = c / W, fr = r / H; if (!portIsland(fc, fr)) continue; const i = IDX(c, r);
    if (water[i]) continue;
    developable[i] = 0; econ.USE[i] = USE_IND; econ.DEV[i] = 0.75; terrain[i] = "grass";
    landmark[i] = (c % 3 === 0) ? LM_CRANE : (c % 3 === 1) ? LM_DOCK : 0; // cranes, docks, and (0) container/warehouse sheds
  }

  // --- seed the downtown founding so the financial core agglomerates here ---
  for (let dr = -5; dr <= 5; dr++) for (let dc = -5; dc <= 5; dc++) {
    const c = dt.col + dc, r = dt.row + dr; if (c < 0 || c >= W || r < 0 || r >= H) continue; const i = IDX(c, r);
    if (!developable[i]) continue; const d = Math.hypot(dc, dr); if (d > 5) continue;
    econ.DEV[i] = 0.4; econ.USE[i] = d < 2.2 ? USE_OFFICE : USE_RES;
  }
  return econ;
}

export function recomputeAccess(e: CityEconomy) {
  const seg = (c: number, r: number, segs: Seg[]) => { let m = Infinity; for (const s of segs) m = Math.min(m, distSeg(c, r, s)); return m; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = IDX(c, r);
    e.accHwy[i] = Math.exp(-seg(c, r, e.hwy) / 7);
    e.accRail[i] = Math.exp(-seg(c, r, e.rail) / 6);
    e.accPort[i] = Math.exp(-Math.hypot(c - e.port.col, r - e.port.row) / 26);
    e.accAir[i] = Math.exp(-Math.hypot(c - e.airport.col, r - e.airport.row) / 24);
  }
}

export function stepCity(e: CityEconomy) {
  const { DEV, USE, LV, accHwy, accRail, accPort, accAir, amenity, developable } = e;
  const job = new Float32Array(N), pop = new Float32Array(N), off = new Float32Array(N), ind = new Float32Array(N);
  for (let i = 0; i < N; i++) { const u = USE[i], d = DEV[i]; if (u === USE_OFFICE) { job[i] = d; off[i] = d; } else if (u === USE_RETAIL) job[i] = d * 0.6; else if (u === USE_IND) { job[i] = d * 0.8; ind[i] = d; } else if (u === USE_RES) pop[i] = d; }
  const jobB = blur(job, 6), popB = blur(pop, 5), offB = blur(off, 2), indB = blur(ind, 4), devB = blur(DEV, 4);

  // a university district anchor (mid-rise, research offices, student housing)
  const uni = { col: W * 0.50, row: H * 0.66 };
  const bOffA = new Float32Array(N), bRetA = new Float32Array(N), bIndA = new Float32Array(N), bResA = new Float32Array(N);
  const dev: number[] = [];
  for (let i = 0; i < N; i++) {
    if (!developable[i]) continue; dev.push(i);
    const c = i % W, r = (i / W) | 0;
    const general = accHwy[i] + 0.4 * accRail[i];
    const offSat = offB[i] / (offB[i] + 0.5);
    const accUni = Math.exp(-Math.hypot(c - uni.col, r - uni.row) / 14);                 // university halo
    // AIRPORT is a major economic magnet: cargo/logistics + hotels + office parks.
    bOffA[i] = 2.4 * offSat + 0.9 * accHwy[i] + 0.6 * accPort[i] + 0.6 * amenity[i] + 0.9 * accAir[i] + 0.8 * accUni;
    bRetA[i] = 2.2 * popB[i] + 0.5 * general + 0.7 * accAir[i] + 0.4 * accUni;            // hotels by the airport
    bIndA[i] = 1.8 * accRail[i] + 1.4 * accPort[i] + 1.1 * accAir[i] + 0.4 * accHwy[i] - 0.8 * offSat - 0.5 * amenity[i]; // airport logistics/warehousing
    bResA[i] = 0.35 + 0.9 * jobB[i] + 0.8 * devB[i] + 0.7 * amenity[i] + 0.5 * accHwy[i] + 0.4 * accUni - 1.0 * indB[i]; // sprawl + student housing
    const best = Math.max(bOffA[i], bRetA[i], bIndA[i], bResA[i]);
    LV[i] += 0.16 * ((best + 1.6 * Math.max(0, best - 1.1) ** 2) - LV[i]);
  }

  // The city never stops growing: demand ramps to maturity (~step 100) then keeps
  // expanding slowly, so the frontier develops and well-placed land APPRECIATES
  // over time (real estate becomes a real bet). Capped so it doesn't run away.
  const ramp = e.step < 100 ? e.step / 100 : Math.min(2.2, 1 + (e.step - 100) * 0.006);
  // scarce uses are a SMALL share of a big region; residential (fallback) is the bulk.
  let dOff = Math.round(dev.length * 0.04 * ramp), dRet = Math.round(dev.length * 0.085 * ramp), dInd = Math.round(dev.length * 0.085 * ramp);
  const bestOf = (i: number) => Math.max(bOffA[i], bRetA[i], bIndA[i], bResA[i]);
  dev.sort((a, b) => bestOf(b) - bestOf(a));
  const claimUse = new Int8Array(N), claimBid = new Float32Array(N), THRESH = 0.45;
  for (const i of dev) {
    const opts: [number, number][] = [[bOffA[i], USE_OFFICE], [bRetA[i], USE_RETAIL], [bIndA[i], USE_IND], [bResA[i], USE_RES]];
    opts.sort((x, y) => y[0] - x[0]);
    for (const [bid, u] of opts) {
      if (bid < THRESH) break;
      if (u === USE_OFFICE && dOff <= 0) continue;
      if (u === USE_RETAIL && dRet <= 0) continue;
      if (u === USE_IND && dInd <= 0) continue;
      claimUse[i] = u as 0 | 1 | 2 | 3 | 4; claimBid[i] = bid;
      if (u === USE_OFFICE) dOff--; else if (u === USE_RETAIL) dRet--; else if (u === USE_IND) dInd--;
      break;
    }
  }
  for (const i of dev) {
    if (claimUse[i]) { USE[i] = claimUse[i]; const just = Math.max(0, Math.min(1, (claimBid[i] - 0.3) / 2.0)); DEV[i] += (just > DEV[i] ? 0.08 : 0.04) * (just - DEV[i]); }
    else if (DEV[i] > 0) { DEV[i] -= 0.05 * DEV[i]; if (DEV[i] < 0.02) DEV[i] = 0; }
  }
  e.step++;
}

export function growInitial(e: CityEconomy, steps: number) { for (let i = 0; i < steps; i++) stepCity(e); }

export function applyShock(e: CityEconomy, kind: "interchange" | "lose_rail", col?: number, row?: number) {
  if (kind === "interchange" && col != null && row != null) { e.hwy.push([col - 14, row, col + 14, row], [col, row - 14, col, row + 14]); recomputeAccess(e); }
  else if (kind === "lose_rail") { e.rail = []; recomputeAccess(e); }
}

// --- derive the visual snapshot from the live economy -------------------------
const MAXH: Record<number, number> = { [USE_OFFICE]: 56, [USE_RETAIL]: 11, [USE_IND]: 5, [USE_RES]: 6 };
const LM_NAME = ["", "runway", "terminal", "crane", "dock"] as const;
export function deriveMap(e: CityEconomy): CityMap {
  const parcels: Parcel[] = [];
  // Several distinct street grids (different angle / offset / block scale). Each
  // locality uses one, so grids meet at SEAMS — the look of districts that grew
  // in different eras rather than one master plan.
  const SYS = Array.from({ length: 6 }, (_, k) => ({ ang: (hash2(k, 7, e.seed) - 0.5) * 0.95, ox: hash2(k, 11, e.seed) * 60, oy: hash2(k, 13, e.seed) * 60, sc: 0.8 + hash2(k, 17, e.seed) * 0.7 }));
  const core = { col: W * 0.64, row: H * 0.49 }; // the historic core (tight old blocks; newer = larger blocks outward)
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const i = IDX(c, r);
    let t = e.terrain[i]; let road: RoadClass = "none"; let zone: Parcel["zone"] = "undeveloped"; let level = 0;
    let dh = Infinity; for (const s of e.hwy) dh = Math.min(dh, distSeg(c, r, s));
    let dr = Infinity; for (const s of e.rail) dr = Math.min(dr, distSeg(c, r, s));
    if (dh < 1.4 && t !== "forest") road = "highway";                                  // highways + causeways (over water = bridges)
    else if (dr < 0.9 && t !== "water" && t !== "forest") road = "rail";

    const u = e.USE[i], d = e.DEV[i];
    if (road === "none" && t === "grass" && d > 0.04) {
      zone = u === USE_OFFICE ? "downtown" : u === USE_RETAIL ? "commercial" : u === USE_IND ? "industrial" : "residential";
      const exp = u === USE_OFFICE ? 1.25 : 1;
      level = Math.max(1, Math.round((d ** exp) * (MAXH[u] ?? 4)));
    }
    if (t === "grass" && road === "none" && zone !== "undeveloped") {
      const s = SYS[Math.floor(fbm(c * 0.014, r * 0.014, e.seed + 30) * SYS.length) % SYS.length];
      const cs = Math.cos(s.ang), sn = Math.sin(s.ang);
      const j = (fbm(c * 0.16, r * 0.16, e.seed + 9) - 0.5) * 1.8;           // wiggle → organic, non-straight streets
      const u = c * cs + r * sn + s.ox + j, v = -c * sn + r * cs + s.oy + j;
      const baseSp = zone === "downtown" ? 3 : zone === "commercial" ? 5 : zone === "industrial" ? 11 : 6;
      const sp = Math.max(2, Math.round(baseSp * s.sc + Math.hypot(c - core.col, r - core.row) * 0.012)); // older core tight, newer suburbs larger
      const mu = ((u % sp) + sp) % sp, mv = ((v % sp) + sp) % sp;
      const onU = mu < 1, onV = mv < 1;
      if (onU || onV) {
        // suburban cul-de-sac feel: occasionally drop a through-street → dead ends / superblocks
        const culdesac = zone === "residential" && fbm(c * 0.3, r * 0.3, e.seed + 4) > 0.82;
        if (!culdesac) {
          const arU = onU && Math.round(u / sp) % 4 === 0, arV = onV && Math.round(v / sp) % 4 === 0;
          road = (arU || arV) ? "arterial" : "local";
          level = 0;
        }
      }
    }
    const lm = e.landmark[i];
    const p: Parcel = { id: `p-${r}-${c}`, row: r, col: c, terrain: t, zone, roadClass: road, buildingLevel: Math.max(0, level), value: Math.round(150_000 + e.LV[i] * 700_000) };
    if (lm) { p.landmark = LM_NAME[lm] as Parcel["landmark"]; if (lm === LM_TERMINAL) { p.zone = "commercial"; p.buildingLevel = 3; } if (lm === LM_DOCK) { p.zone = "industrial"; p.buildingLevel = 1; } }
    // port/airport infrastructure is civic — built but not for private sale (and its LV isn't simulated)
    if (!e.developable[i] && p.buildingLevel > 0) p.owner = "civic";
    parcels.push(p);
  }
  // emergent district anchors
  const offB = blur(useField(e, USE_OFFICE), 4), indB = blur(useField(e, USE_IND), 4);
  let dtI = 0, indI = 0; for (let i = 0; i < N; i++) { if (offB[i] > offB[dtI]) dtI = i; if (indB[i] > indB[indI]) indI = i; }
  const districts: District[] = [
    { name: "Downtown / Brickell", col: dtI % W, row: (dtI / W) | 0 },
    { name: "PortMiami (container port)", col: e.port.col, row: e.port.row },
    { name: "Intl. Airport & Logistics", col: e.airport.col, row: e.airport.row },
    { name: "Industrial / Freight Belt", col: indI % W, row: (indI / W) | 0 },
    { name: "Barrier Island (luxury beach)", col: Math.round(W * 0.83), row: Math.round(H * 0.5) },
  ];
  return { name: "Bayport", cols: W, rows: H, parcels, districts };
}
function useField(e: CityEconomy, use: number): Float32Array { const a = new Float32Array(N); for (let i = 0; i < N; i++) if (e.USE[i] === use) a[i] = e.DEV[i]; return a; }
