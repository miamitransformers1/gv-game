import { useCallback, useEffect, useMemo, useRef } from "react";
import type { CityMap, Parcel } from "@gv/sim";

/**
 * Isometric metropolitan-region renderer.
 *
 * Strategy for scale: the entire city (thousands of tiles/buildings) is painted
 * ONCE to an offscreen canvas; pan/zoom just blits that bitmap with a camera
 * transform, so it stays smooth no matter how big the city is. Draws terrain
 * (water/forest/farm/mountain/beach/parks), a road hierarchy (highways /
 * arterials / local), varied buildings, and landmarks (airport, port, stadium).
 *
 * Read-only for now. (Street-level crispness + animation = a future WebGL pass.)
 */

const TW = 22;     // base tile width
const TH = 11;     // base tile height
const FLOOR = 4.5; // px per floor
const INSET = 0.9;
const PAD = 40;

interface Cam { scale: number; x: number; y: number }
type P = { x: number; y: number };

const wX = (c: number, r: number) => (c - r) * (TW / 2);
const wY = (c: number, r: number) => (c + r) * (TH / 2);

export interface CityCompany { id: string; name: string; owner: string }

export function CityCanvas({ map, companies, selectedId, onSelect }: {
  map: CityMap;
  companies: CityCompany[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cam = useRef<Cam>({ scale: 1, x: 0, y: 0 });
  const minScale = useRef(0.2);

  const nameById = useMemo(() => Object.fromEntries(companies.map((c) => [c.id, c.name])), [companies]);
  const ownerById = useMemo(() => Object.fromEntries(companies.map((c) => [c.id, c.owner])), [companies]);
  // Live refs so ticks/selection don't reset the camera.
  const dataRef = useRef({ nameById, ownerById, selectedId });
  dataRef.current = { nameById, ownerById, selectedId };
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const markersRef = useRef<Array<{ id: string; sx: number; sy: number }>>([]);

  // Build the offscreen city bitmap + bounds + label anchors once per map.
  const baked = useMemo(() => bakeCity(map), [map]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    blit(canvas, baked, cam.current, map.districts, dataRef.current, markersRef.current);
  }, [baked, map]);

  const fit = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.clientWidth === 0) return;
    const vw = canvas.clientWidth, vh = canvas.clientHeight;
    const cw = baked.maxX - baked.minX, ch = baked.maxY - baked.minY;
    const s = Math.min(vw / cw, vh / ch) * 0.96;
    minScale.current = s * 0.8;
    cam.current = {
      scale: s,
      x: (vw - cw * s) / 2 - baked.minX * s,
      y: (vh - ch * s) / 2 - baked.minY * s,
    };
  }, [baked]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = requestAnimationFrame(() => { fit(); draw(); });
    const onResize = () => { fit(); draw(); };
    window.addEventListener("resize", onResize);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.12 : 1 / 1.12);
    };
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = 0;
    const onDown = (e: PointerEvent) => { dragging = true; moved = 0; sx = e.clientX; sy = e.clientY; ox = cam.current.x; oy = cam.current.y; canvas.setPointerCapture(e.pointerId); };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      cam.current.x = ox + dx; cam.current.y = oy + dy; draw();
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (moved >= 6) return; // it was a pan, not a click
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      let hit: string | null = null, best = 18;
      for (const m of markersRef.current) {
        const d = Math.hypot(m.sx - px, m.sy - py);
        if (d < best) { best = d; hit = m.id; }
      }
      onSelectRef.current(hit);
    };

    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
    };
  }, [draw, fit]);

  // Redraw the highlight when the selection changes.
  useEffect(() => { draw(); }, [selectedId, draw]);

  const zoomAt = (px: number, py: number, factor: number) => {
    const c = cam.current;
    const next = clamp(c.scale * factor, minScale.current, 5);
    const k = next / c.scale;
    cam.current = { scale: next, x: px - (px - c.x) * k, y: py - (py - c.y) * k };
    draw();
  };
  const zoomCenter = (f: number) => {
    const canvas = canvasRef.current; if (!canvas) return;
    zoomAt(canvas.clientWidth / 2, canvas.clientHeight / 2, f);
  };

  return (
    <div className="city-stage">
      <canvas ref={canvasRef} className="citycanvas" />
      <div className="zoom-controls">
        <button onClick={() => zoomCenter(1.3)} title="Zoom in">+</button>
        <button onClick={() => zoomCenter(1 / 1.3)} title="Zoom out">−</button>
        <button className="fit" onClick={() => { fit(); draw(); }} title="Fit region">⤢</button>
      </div>
      <div className="city-hint">click a building · scroll to zoom · drag to pan</div>
    </div>
  );
}

// --- bake the whole city to an offscreen canvas -------------------------------

interface Baked {
  canvas: HTMLCanvasElement;
  ox: number; oy: number;          // world→offscreen-pixel offset
  minX: number; minY: number; maxX: number; maxY: number;
  labels: Array<{ wx: number; wyTop: number; text: string }>;
}

function bakeCity(map: CityMap): Baked {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of map.parcels) {
    const x = wX(p.col, p.row), y = wY(p.col, p.row);
    const top = p.buildingLevel * FLOOR + (p.terrain === "mountain" ? 34 : 0) + (p.landmark === "crane" ? 40 : 0);
    if (x - TW / 2 < minX) minX = x - TW / 2;
    if (x + TW / 2 > maxX) maxX = x + TW / 2;
    if (y - TH / 2 - top < minY) minY = y - TH / 2 - top;
    if (y + TH / 2 > maxY) maxY = y + TH / 2;
  }

  const ox = PAD - minX, oy = PAD - minY;
  const W = Math.ceil(maxX - minX + PAD * 2), H = Math.ceil(maxY - minY + PAD * 2);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(ox, oy);

  const ordered = [...map.parcels].sort((a, b) => a.row + a.col - (b.row + b.col));
  const names = new Set(map.parcels.filter((p) => p.companyId).map((p) => p.companyId!));
  const labels: Baked["labels"] = [];

  for (const p of ordered) {
    const x = wX(p.col, p.row), y = wY(p.col, p.row);
    paintGround(ctx, x, y, p);
    let topY = y;
    if (p.terrain === "mountain") paintMountain(ctx, x, y, p);
    else if (p.landmark) topY = paintLandmark(ctx, x, y, p);
    else if (p.terrain === "grass" && p.buildingLevel > 0) topY = paintBuilding(ctx, x, y, p);
    if (p.companyId && names.has(p.companyId)) labels.push({ wx: x, wyTop: topY, text: p.companyId });
  }

  return { canvas, ox, oy, minX, minY, maxX, maxY, labels };
}

// --- blit (pan/zoom) ----------------------------------------------------------

interface BlitData { nameById: Record<string, string>; ownerById: Record<string, string>; selectedId: string | null }

function blit(canvas: HTMLCanvasElement, baked: Baked, cam: Cam, districts: CityMap["districts"], data: BlitData, markersOut: Array<{ id: string; sx: number; sy: number }>) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const vw = canvas.clientWidth, vh = canvas.clientHeight;
  if (vw === 0) return;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const sky = ctx.createLinearGradient(0, 0, 0, vh);
  sky.addColorStop(0, "#a9d3f0"); sky.addColorStop(1, "#dceadf");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, vw, vh);

  const s = cam.scale;
  ctx.imageSmoothingEnabled = s < 1.4;
  ctx.drawImage(
    baked.canvas,
    cam.x - baked.ox * s, cam.y - baked.oy * s,
    baked.canvas.width * s, baked.canvas.height * s,
  );

  // District labels (when zoomed out) and company labels (when in closer).
  ctx.textAlign = "center";
  if (s < 0.7) {
    ctx.font = "700 13px ui-sans-serif, system-ui, sans-serif";
    for (const d of districts) {
      const sx = cam.x + wX(d.col, d.row) * s, sy = cam.y + wY(d.col, d.row) * s;
      if (sx < -40 || sx > vw + 40 || sy < -20 || sy > vh + 20) continue;
      label(ctx, sx, sy, d.name, "rgba(14,17,23,0.72)");
    }
  }
  // Company markers — clickable pins over each company's building.
  markersOut.length = 0;
  ctx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
  for (const l of baked.labels) {
    const sx = cam.x + l.wx * s, sy = cam.y + l.wyTop * s;
    if (sx < -40 || sx > vw + 40 || sy < -40 || sy > vh + 40) continue;
    markersOut.push({ id: l.text, sx, sy });
    const selected = data.selectedId === l.text;
    const mine = data.ownerById[l.text] === "player";
    drawMarker(ctx, sx, sy, selected, mine);
    if (selected || s > 0.95) label(ctx, sx, sy - 18, data.nameById[l.text] ?? l.text, selected ? "rgba(124,140,255,0.95)" : "rgba(12,15,22,0.86)");
  }
}

function drawMarker(ctx: CanvasRenderingContext2D, x: number, y: number, selected: boolean, mine: boolean) {
  const r = selected ? 6 : 4;
  // stem
  ctx.strokeStyle = "rgba(12,15,22,0.5)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 10); ctx.stroke();
  // head
  ctx.beginPath(); ctx.arc(x, y - 12, r, 0, Math.PI * 2);
  ctx.fillStyle = mine ? "#f0c24d" : selected ? "#7c8cff" : "#ffffff";
  ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = selected ? "#7c8cff" : "rgba(12,15,22,0.55)"; ctx.stroke();
  if (selected) { ctx.beginPath(); ctx.arc(x, y - 12, r + 4, 0, Math.PI * 2); ctx.strokeStyle = "rgba(124,140,255,0.8)"; ctx.lineWidth = 2; ctx.stroke(); }
}

// --- terrain ------------------------------------------------------------------

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, w = TW, h = TH) {
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y + h / 2); ctx.lineTo(x - w / 2, y);
  ctx.closePath();
}

function fill(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = TW, h = TH) {
  diamond(ctx, x, y, w, h); ctx.fillStyle = color; ctx.fill();
}

function paintGround(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel) {
  // Roads first, so highways read as bridges/causeways over water.
  if (p.roadClass !== "none") {
    fill(ctx, x, y, p.roadClass === "highway" ? "#3f444c" : p.roadClass === "arterial" ? "#52575f" : "#646a73");
    if (p.roadClass !== "local") {
      ctx.strokeStyle = p.roadClass === "highway" ? "#e8e2cf" : "#d9c66a";
      ctx.lineWidth = p.roadClass === "highway" ? 1.1 : 0.7;
      ctx.beginPath(); ctx.moveTo(x - TW / 4, y); ctx.lineTo(x + TW / 4, y); ctx.stroke();
    }
    return;
  }
  if (p.terrain === "water") {
    fill(ctx, x, y, "#2f7bb0");
    fill(ctx, x, y - 0.5, "#4f9fd8", TW * 0.5, TH * 0.5);
    return;
  }
  switch (p.terrain) {
    case "forest": fill(ctx, x, y, "#3f7d4a"); cluster(ctx, x, y); return;
    case "farm": fill(ctx, x, y, (Math.floor(p.col / 2) + Math.floor(p.row / 2)) % 2 ? "#cda85a" : "#b89042"); return;
    case "beach": fill(ctx, x, y, "#e7d9a6"); return;
    case "park": fill(ctx, x, y, "#57aa5b"); cluster(ctx, x, y); return;
    case "tarmac": {
      fill(ctx, x, y, "#5b6168");
      if (p.landmark === "runway") {
        ctx.strokeStyle = "#eef0f2"; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(x - TW / 3, y); ctx.lineTo(x + TW / 3, y); ctx.stroke(); ctx.setLineDash([]);
      }
      return;
    }
    default:
      fill(ctx, x, y, p.zone === "undeveloped" ? "#92bd6e" : p.buildingLevel > 0 ? "#b9b3a3" : "#79b86a");
      if (p.terrain === "grass" && p.zone === "undeveloped" && (p.col * 7 + p.row * 13) % 11 === 0) tree(ctx, x, y, 1);
  }
}

function paintMountain(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel) {
  fill(ctx, x, y, "#7e8a76");
  const h = 18 + ((p.col * 13 + p.row * 7) % 18);
  const peak = { x, y: y - h };
  tri(ctx, peak, { x: x - TW / 2, y }, { x, y: y + TH / 2 }, "#6f7a68");
  tri(ctx, peak, { x, y: y + TH / 2 }, { x: x + TW / 2, y }, "#5d6657");
  // snow cap
  tri(ctx, peak, { x: x - TW / 6, y: y - h * 0.5 }, { x: x + TW / 6, y: y - h * 0.5 }, "#eef2f4");
}

// --- roads markings handled in paintGround; buildings below -------------------

interface Faces { top: string; left: string; right: string; glass: string }
const DOWNTOWN: Faces[] = [
  { top: "#a6d6f5", left: "#5b97c9", right: "#3f73a3", glass: "#dff0ff" },
  { top: "#a9dce2", left: "#56a0a8", right: "#3c7c84", glass: "#e6fbff" },
  { top: "#b7c4f0", left: "#6f7fcb", right: "#4f5da6", glass: "#eef0ff" },
];
const COMMERCIAL: Faces[] = [
  { top: "#f1dcab", left: "#cdb074", right: "#a78d56", glass: "#fff2cc" },
  { top: "#ecbaa2", left: "#c48a72", right: "#9e6b56", glass: "#ffe3d2" },
];
const INDUSTRIAL: Faces = { top: "#c6ccd1", left: "#969ca2", right: "#727981", glass: "#e4e9ed" };
const HOUSE: Faces = { top: "#f4e8d0", left: "#dccaa8", right: "#bba886", glass: "#fff6e2" };
const ROOFS = ["#c0533f", "#3f6fa0", "#4f8a5a", "#b58b3f", "#8d4f7a"];

function paintBuilding(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel): number {
  const H = p.buildingLevel * FLOOR;
  if (p.zone === "downtown") return tower(ctx, x, y, p, H);
  if (p.zone === "commercial") return box(ctx, x, y, INSET, 0, H, variant(COMMERCIAL, p), p.buildingLevel >= 3), y - H;
  if (p.zone === "industrial") return box(ctx, x, y, INSET, 0, Math.max(H, FLOOR), INDUSTRIAL, false), y - Math.max(H, FLOOR);
  return house(ctx, x, y, p, H);
}

function tower(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel, H: number): number {
  const f = variant(DOWNTOWN, p);
  box(ctx, x, y, INSET, 0, H * 0.6, f, true);
  box(ctx, x, y, INSET * 0.74, H * 0.6, H * 0.85, f, true);
  box(ctx, x, y, INSET * 0.5, H * 0.85, H, f, true);
  return y - H;
}

function house(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel, H: number): number {
  const s = INSET * 0.8, wallH = Math.max(H, FLOOR);
  box(ctx, x, y, s, 0, wallH, HOUSE, false);
  const hw = (TW / 2) * s, hh = (TH / 2) * s;
  const T = { x, y: y - hh - wallH }, R = { x: x + hw, y: y - wallH }, B = { x, y: y + hh - wallH }, L = { x: x - hw, y: y - wallH };
  const apex = { x, y: y - wallH - hh - 6 };
  const roof = variant(ROOFS, p);
  tri(ctx, apex, L, T, shade(roof, 0.12)); tri(ctx, apex, T, R, roof);
  tri(ctx, apex, R, B, shade(roof, -0.16)); tri(ctx, apex, B, L, shade(roof, -0.28));
  return apex.y;
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, baseH: number, topH: number, f: Faces, windows: boolean): void {
  const hw = (TW / 2) * s, hh = (TH / 2) * s;
  const T = { x, y: y - hh }, R = { x: x + hw, y }, B = { x, y: y + hh }, L = { x: x - hw, y };
  const at = (pt: P, h: number) => ({ x: pt.x, y: pt.y - h });
  quad(ctx, at(L, baseH), at(B, baseH), at(B, topH), at(L, topH), f.left);
  quad(ctx, at(B, baseH), at(R, baseH), at(R, topH), at(B, topH), f.right);
  if (windows) { faceWin(ctx, L, B, baseH, topH, f.glass); faceWin(ctx, B, R, baseH, topH, f.glass); }
  quad(ctx, at(T, topH), at(R, topH), at(B, topH), at(L, topH), f.top);
}

function faceWin(ctx: CanvasRenderingContext2D, aG: P, bG: P, baseH: number, topH: number, glass: string) {
  const span = topH - baseH;
  const floors = Math.min(Math.round(span / FLOOR), 12);
  if (floors < 1 || span < 6) return;
  const pt = (u: number, v: number) => ({ x: aG.x + u * (bG.x - aG.x), y: aG.y + u * (bG.y - aG.y) - (baseH + v * span) });
  ctx.fillStyle = glass;
  for (let fl = 0; fl < floors; fl++) {
    const v0 = (fl + 0.32) / floors, v1 = (fl + 0.72) / floors;
    for (let c = 0; c < 2; c++) { const u0 = (c + 0.26) / 2, u1 = (c + 0.74) / 2; quad(ctx, pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1), glass); }
  }
}

// --- landmarks ----------------------------------------------------------------

function paintLandmark(ctx: CanvasRenderingContext2D, x: number, y: number, p: Parcel): number {
  switch (p.landmark) {
    case "terminal": return box(ctx, x, y, INSET, 0, p.buildingLevel * FLOOR, { top: "#dfe6ee", left: "#a8b6c6", right: "#8595a8", glass: "#f2f7ff" }, true), y - p.buildingLevel * FLOOR;
    case "stadium": {
      ctx.fillStyle = "#dfe6e2"; ctx.beginPath(); ctx.ellipse(x, y - 5, TW * 0.7, TH * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5fae5f"; ctx.beginPath(); ctx.ellipse(x, y - 5, TW * 0.45, TH * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      return y - 14;
    }
    case "crane": {
      fill(ctx, x, y, "#8a6a45");
      ctx.strokeStyle = "#e0772f"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.lineTo(x + 16, y - 30); ctx.stroke();
      return y - 30;
    }
    case "dock": {
      fill(ctx, x, y, "#8a6a45");
      const colors = ["#c0533f", "#3f6fa0", "#4f8a5a", "#b58b3f"];
      ctx.fillStyle = colors[(p.col + p.row) % colors.length]!;
      ctx.fillRect(x - 4, y - 6, 8, 5);
      return y - 6;
    }
    default:
      if (p.buildingLevel > 0) return paintBuilding(ctx, x, y, { ...p, landmark: undefined });
      return y;
  }
}

// --- primitives & utils -------------------------------------------------------

function quad(ctx: CanvasRenderingContext2D, a: P, b: P, c: P, d: P, color: string) {
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function tri(ctx: CanvasRenderingContext2D, a: P, b: P, c: P, color: string) {
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function tree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = "#2c8a4e"; ctx.beginPath(); ctx.arc(x, y - 3 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
}
function cluster(ctx: CanvasRenderingContext2D, x: number, y: number) {
  tree(ctx, x - 4, y, 1); tree(ctx, x + 4, y - 2, 0.9); tree(ctx, x, y + 3, 0.85);
}
function label(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, bg: string) {
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = bg; roundRect(ctx, x - w / 2, y - 9, w, 18, 6); ctx.fill();
  ctx.fillStyle = "#eef1f6"; ctx.fillText(text, x, y + 4);
}
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function variant<T>(arr: T[], p: Parcel): T { return arr[(p.col * 31 + p.row * 17) % arr.length]!; }
function clamp(n: number, lo: number, hi: number) { return n < lo ? lo : n > hi ? hi : n; }
function shade(hex: string, amount: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const f = 1 + amount, c = (n: number) => Math.max(0, Math.min(255, Math.round(n * f)));
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}
