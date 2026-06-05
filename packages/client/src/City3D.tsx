import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { MapControls, Sky } from "@react-three/drei";
import type { CityMap, Parcel } from "@gv/sim";

/**
 * STEP A — the true 3D metropolitan flyover (replaces the isometric canvas).
 *
 * A real 3D city seen from a drone: procedurally-extruded buildings clustered
 * into districts, roads/highways, water + port + airport zones, hills, sky, and
 * atmospheric haze — driven by the economy's map data, rendered with GPU
 * instancing so thousands of buildings stay smooth. Fly-camera: drag to pan,
 * scroll to zoom, right-drag to orbit/tilt.
 *
 * (Clicking buildings to discover companies = Step B.)
 *
 * Instanced meshes are built imperatively and dropped in via <primitive> to
 * sidestep r3f/three JSX-typing version friction.
 */

const FLOOR = 0.5;
const ZONE: Record<string, string> = {
  downtown: "#9db8e6", commercial: "#d8c49a", residential: "#d09b78",
  industrial: "#aab0b6", undeveloped: "#b7c08f",
};

export function City3D({ map, owned, selected, onSelect }: {
  map: CityMap;
  owned: Set<string>;
  selected: { row: number; col: number } | null;
  onSelect: (t: { row: number; col: number } | null) => void;
}) {
  const cx = map.cols / 2;
  const cz = map.rows / 2;
  const span = Math.max(map.cols, map.rows); // scale the view to the region size
  const down = useRef<{ x: number; y: number } | null>(null);
  return (
    <Canvas camera={{ position: [0, span * 0.55, span * 0.82], fov: 50, near: 0.5, far: span * 12 }} dpr={[1, 1.75]} gl={{ antialias: true }}>
      <color attach="background" args={["#cfe0ee"]} />
      <fog attach="fog" args={["#cfe0ee", span * 0.85, span * 2.8]} />
      <Sky sunPosition={[300, 160, 240]} turbidity={5} rayleigh={1.2} />
      <hemisphereLight args={["#e3f1ff", "#6f7d56", 0.75]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[span * 0.4, span * 0.6, span * 0.3]} intensity={1.2} />

      {/* Ground also captures clicks → pick the parcel under the cursor (buildings
          don't block the ray). Drag (camera) is ignored via a movement threshold. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]} position={[-0.5, 0, -0.5]}
        onPointerDown={(e) => { down.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY }; }}
        onPointerUp={(e) => {
          const d = down.current; down.current = null; if (!d) return;
          if (Math.hypot(e.nativeEvent.clientX - d.x, e.nativeEvent.clientY - d.y) > 6) return; // was a drag
          const col = Math.round(e.point.x + cx), row = Math.round(e.point.z + cz);
          onSelect(col >= 0 && row >= 0 && col < map.cols && row < map.rows ? { row, col } : null);
        }}
      >
        <planeGeometry args={[map.cols + 8, map.rows + 8]} />
        <meshStandardMaterial color="#7cb86a" roughness={1} />
      </mesh>

      <InstancedTiles parcels={map.parcels} cx={cx} cz={cz} kind="flats" />
      <InstancedTiles parcels={map.parcels} cx={cx} cz={cz} kind="mountains" />
      <Buildings map={map} cx={cx} cz={cz} />
      <Cars map={map} cx={cx} cz={cz} />
      <Markers owned={owned} selected={selected} cx={cx} cz={cz} />

      <MapControls makeDefault maxPolarAngle={1.45} minDistance={10} maxDistance={span * 2.6} />
    </Canvas>
  );
}

function Markers({ owned, selected, cx, cz }: { owned: Set<string>; selected: { row: number; col: number } | null; cx: number; cz: number }) {
  const ownedMesh = useMemo(() => {
    const ids = [...owned].map((s) => s.split(",").map(Number) as [number, number]);
    if (!ids.length) return null;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), new THREE.MeshStandardMaterial({ color: "#f0c24d", emissive: "#6e5210", emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), ids.length);
    const d = new THREE.Object3D();
    ids.forEach(([r, c], i) => { d.position.set(c - cx, 0.5, r - cz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.instanceMatrix.needsUpdate = true; m.raycast = () => null;
    return m;
  }, [owned, cx, cz]);
  useEffect(() => () => { if (ownedMesh) { ownedMesh.geometry.dispose(); (ownedMesh.material as THREE.Material).dispose(); } }, [ownedMesh]);
  return (
    <>
      {ownedMesh && <primitive object={ownedMesh} />}
      {selected && (
        <mesh position={[selected.col - cx, 7, selected.row - cz]} raycast={() => null}>
          <boxGeometry args={[1.1, 14, 1.1]} />
          <meshBasicMaterial color="#3cd0ff" transparent opacity={0.28} />
        </mesh>
      )}
    </>
  );
}

type Kind = "buildings" | "mountains" | "flats";

function InstancedTiles({ parcels, cx, cz, kind }: { parcels: Parcel[]; cx: number; cz: number; kind: Kind }) {
  const mesh = useMemo(() => buildInstanced(parcels, cx, cz, kind), [parcels, cx, cz, kind]);
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); }, [mesh]);
  return <primitive object={mesh} />;
}

function buildInstanced(parcels: Parcel[], cx: number, cz: number, kind: Kind): THREE.InstancedMesh {
  const rows = selectRows(parcels, kind);
  const geo = kind === "flats" ? new THREE.PlaneGeometry(1, 1) : new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshStandardMaterial({
    roughness: kind === "buildings" ? 0.72 : 1,
    metalness: kind === "buildings" ? 0.06 : 0,
    side: kind === "flats" ? THREE.DoubleSide : THREE.FrontSide,
  });
  const m = new THREE.InstancedMesh(geo, mat, Math.max(rows.length, 1));
  const d = new THREE.Object3D();
  const col = new THREE.Color();

  rows.forEach(({ p, color, height }, i) => {
    if (kind === "flats") {
      const y = p.terrain === "water" ? 0.03 : 0.06;
      d.position.set(p.col - cx, y, p.row - cz);
      d.rotation.set(-Math.PI / 2, 0, 0);
      d.scale.set(1, 1, 1);
    } else {
      d.position.set(p.col - cx, height / 2, p.row - cz);
      d.rotation.set(0, 0, 0);
      d.scale.set(kind === "buildings" ? 0.82 : 1.1, height, kind === "buildings" ? 0.82 : 1.1);
    }
    d.updateMatrix();
    m.setMatrixAt(i, d.matrix);
    col.set(color);
    m.setColorAt(i, col);
  });
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.raycast = () => null;
  return m;
}

interface Row { p: Parcel; color: string; height: number }

function selectRows(parcels: Parcel[], kind: Kind): Row[] {
  const out: Row[] = [];
  for (const p of parcels) {
    if (kind === "buildings") {
      if (p.terrain === "grass" && p.roadClass === "none" && !p.landmark && p.buildingLevel > 0) {
        out.push({ p, color: ZONE[p.zone] ?? "#cccccc", height: Math.max(0.4, p.buildingLevel * FLOOR) });
      }
    } else if (kind === "mountains") {
      if (p.terrain === "mountain") {
        const height = 1.4 + ((p.col * 13 + p.row * 7) % 20) * 0.22;
        out.push({ p, color: height > 4.5 ? "#cdd6d0" : "#74836a", height });
      }
    } else {
      const color = flatColor(p);
      if (color) out.push({ p, color, height: 0 });
    }
  }
  return out;
}

function flatColor(p: Parcel): string | null {
  if (p.roadClass === "highway") return "#33373d";
  if (p.roadClass === "rail") return "#5a5048";
  if (p.roadClass === "arterial") return "#474d55";
  if (p.roadClass === "local") return "#565c64";
  switch (p.terrain) {
    case "water": return "#2f6fb0";
    case "beach": return "#e6d6a0";
    case "park": return "#4e9a52";
    case "forest": return "#3a7546";
    case "tarmac": return "#6a6f76";
    case "farm": return (Math.floor(p.col / 2) + Math.floor(p.row / 2)) % 2 ? "#cda85a" : "#b89042";
    default: return null;
  }
}

// --- buildings by category (varied footprints: tiny homes → huge warehouses → setback towers) ---
interface CAtt { fw: number; colors: string[]; roof?: boolean; top?: boolean; capH: number }
const CAT: Record<string, CAtt> = {
  house: { fw: 0.42, colors: ["#ece2cf", "#e3d6bd", "#d9ccae", "#cdbb9a"], roof: true, capH: 1.4 },
  apartment: { fw: 0.62, colors: ["#cdb890", "#c2ac84", "#d4c19a"], capH: 7 },
  retail: { fw: 0.93, colors: ["#ddcaa6", "#e7d2ad", "#cfc0a0"], capH: 1.8 },
  office: { fw: 0.74, colors: ["#bcd0e6", "#c6d8ec", "#b3c6df"], capH: 22 },
  warehouse: { fw: 0.98, colors: ["#aab2b8", "#a0a8af", "#b4bcc1"], capH: 1.5 },
  tower: { fw: 0.56, colors: ["#9db8e6", "#a8c6e2", "#b4c2ee", "#9fd0d8"], top: true, capH: 60 },
};
function classify(p: Parcel): keyof typeof CAT {
  const L = p.buildingLevel, z = p.zone;
  if (z === "downtown") return L >= 14 ? "tower" : "office";
  if (z === "commercial") return L >= 5 ? "office" : "retail";
  if (z === "industrial") return "warehouse";
  return L >= 3 ? "apartment" : "house";
}
function jit(a: number, b: number): number { let h = Math.imul((a + 1) * 73856093 ^ (b + 1) * 19349663, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; }

interface Box { x: number; z: number; fw: number; fd: number; cy: number; h: number; color: string }
function makeBoxes(list: Box[]): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05 }), Math.max(list.length, 1));
  const d = new THREE.Object3D(), col = new THREE.Color();
  list.forEach((b, i) => { d.position.set(b.x, b.cy, b.z); d.scale.set(b.fw, b.h, b.fd); d.rotation.set(0, 0, 0); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); col.set(b.color); mesh.setColorAt(i, col); });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.raycast = () => null;
  return mesh;
}
const ROOF_C = ["#b25a47", "#3f6fa0", "#6a8f4f", "#a98b4f", "#8d6e63"];
function makeRoofs(list: Box[]): THREE.InstancedMesh {
  const g = new THREE.ConeGeometry(0.5, 1, 4); g.rotateY(Math.PI / 4); // square pyramid aligned to axes
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.max(list.length, 1));
  const d = new THREE.Object3D(), col = new THREE.Color();
  list.forEach((b, i) => { d.position.set(b.x, b.cy, b.z); d.scale.set(b.fw, b.h, b.fw); d.rotation.set(0, 0, 0); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); col.set(ROOF_C[Math.floor(jit(b.x * 7, b.z * 5) * ROOF_C.length)]); mesh.setColorAt(i, col); });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.raycast = () => null;
  return mesh;
}
function buildBuildings(map: CityMap, cx: number, cz: number): THREE.Group {
  const blds = map.parcels.filter((p) => p.terrain === "grass" && p.roadClass === "none" && p.buildingLevel > 0 && p.landmark !== "crane" && p.landmark !== "dock");
  const mains: Box[] = [], roofs: Box[] = [], tops: Box[] = [];
  for (const p of blds) {
    const k = classify(p), cf = CAT[k];
    const fw = cf.fw * (0.86 + jit(p.col, p.row) * 0.3), fd = cf.fw * (0.86 + jit(p.row, p.col) * 0.3);
    const h = Math.max(0.4, Math.min(p.buildingLevel * FLOOR, cf.capH));
    const color = cf.colors[Math.floor(jit(p.col * 3 + 1, p.row * 5 + 1) * cf.colors.length)]!;
    const x = p.col - cx, z = p.row - cz;
    mains.push({ x, z, fw, fd, cy: h / 2, h, color });
    if (cf.roof) { const rh = fw * 0.8; roofs.push({ x, z, fw: fw * 1.08, fd: fw * 1.08, cy: h + rh / 2, h: rh, color }); }
    if (cf.top) { const th = h * 0.42; tops.push({ x, z, fw: fw * 0.6, fd: fw * 0.6, cy: h + th / 2, h: th, color }); }
  }
  const group = new THREE.Group();
  group.add(makeBoxes(mains)); group.add(makeBoxes(tops)); group.add(makeRoofs(roofs));
  return group;
}
function Buildings({ map, cx, cz }: { map: CityMap; cx: number; cz: number }) {
  const group = useMemo(() => buildBuildings(map, cx, cz), [map, cx, cz]);
  useEffect(() => () => group.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); if (m.material) (m.material as THREE.Material).dispose(); }), [group]);
  return <primitive object={group} />;
}

// --- moving traffic (the city is never frozen) ---
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const CARC = ["#e05a4d", "#4d8fe0", "#f0c24d", "#f2f2f2", "#5fbf6f", "#cfd3d8"];
const NCARS = 240;
function Cars({ map, cx, cz }: { map: CityMap; cx: number; cz: number }) {
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.22, 0.32), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.2 }), NCARS); m.raycast = () => null; return m; }, []);
  const roads = useMemo(() => {
    const set = new Set<number>(); const tiles: Parcel[] = [];
    for (const p of map.parcels) if (p.roadClass === "highway" || p.roadClass === "arterial") { set.add(p.row * map.cols + p.col); tiles.push(p); }
    return { set, tiles };
  }, [map]);
  const cars = useRef<{ c: number; r: number; d: number; s: number }[]>([]);
  useMemo(() => {
    const arr: { c: number; r: number; d: number; s: number }[] = []; const col = new THREE.Color();
    for (let i = 0; i < NCARS; i++) { const t = roads.tiles.length ? roads.tiles[(Math.random() * roads.tiles.length) | 0]! : null; arr.push({ c: t ? t.col : 0, r: t ? t.row : 0, d: (Math.random() * 4) | 0, s: 3 + Math.random() * 5 }); col.set(CARC[(Math.random() * CARC.length) | 0]!); mesh.setColorAt(i, col); }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; cars.current = arr;
  }, [roads, mesh]);
  useFrame((_, dt) => {
    if (!roads.tiles.length) return; const d = new THREE.Object3D(), W = map.cols, dtc = Math.min(dt, 0.1);
    cars.current.forEach((car, i) => {
      const dir = DIRS[car.d]!; car.c += dir[0]! * car.s * dtc; car.r += dir[1]! * car.s * dtc;
      const cc = Math.round(car.c), rr = Math.round(car.r);
      if (cc < 0 || rr < 0 || cc >= W || rr >= map.rows || !roads.set.has(rr * W + cc)) { const t = roads.tiles[(Math.random() * roads.tiles.length) | 0]!; car.c = t.col; car.r = t.row; car.d = (Math.random() * 4) | 0; }
      d.position.set(car.c - cx, 0.22, car.r - cz); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); }, [mesh]);
  return <primitive object={mesh} />;
}
