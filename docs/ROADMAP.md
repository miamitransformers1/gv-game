# Development Roadmap — the hybrid path

> Decided 2026-06-05. **The economy is the product; the city is the interface.**
> Gameplay systems win over visual realism. We stop chasing a procedural box
> generator and move to a HYBRID: procedural brain (economy, businesses,
> districts, roads, real estate, growth/decline) + **real building ASSETS** for
> the body. We buy cohesive art and let the economy place it — we do NOT build a
> AAA renderer.

## Why
Procedural extruded geometry always reads as a "simulation visualization,"
regardless of how the generator is structured. A city looks real only when it's
made of real building geometry (3D model assets or real-world map data). For a
small team, the realistic path = cohesive low-poly **asset packs** placed by the
procedural economy, with instancing + LOD.

## Asset plan (answers)
- **Strategy:** modular kit-bash library, one cohesive low-poly style, GLB,
  `InstancedMesh` per model + LOD. Economy decides use+intensity → lookup maps to
  a model variant. ~100 base models → thousands of distinct buildings via
  recolor/scale/rotate/kit-bash.
- **Packs:** Synty POLYGON (City, Town, Docks, Construction, Vehicles) as the
  core; Kenney City Kit + Quaternius (free/CC0) to prototype first; KitBash3D
  optional for higher fidelity later.
- **Model count:** ~80–120 base (residential ~20, commercial ~12, downtown
  podium/shaft/crown modules ~20, industrial ~10, landmarks ~15, vehicles/props
  ~15).
- **Downtown towers:** kit-bash podium (fills lot) + stacked shaft modules
  (count = land value) + crown; a few signature hero towers for the skyline.
- **Residential:** houses on small lots, townhomes, apartments/condos; density
  by econ; trees/parks/schools.
- **Industrial:** few warehouse models SCALED to fill large parcels; factories,
  distribution centers + truck props, tanks, rail spurs.
- **Port/airport:** landmark sets — cranes, container stacks (boxes are fine),
  ships; terminal/hangars/tower/planes, runways as ground decals.
- **Economy → assets:** each parcel `{use, tier}`; renderer maps `(use,tier)→model`;
  rising value upgrades the building (lot→small→mid→tower→HQ) via a transient
  construction (crane) model; decline → vacant/boarded → demolished. Cheap
  instance swaps = "economy made visible."

## Phases (economy first)
1. **THE GAME on the current city.** No new visuals. Player-as-person; click a
   building → company/parcel; opportunities (real estate, contracts, logistics,
   lending, construction); hire AI employees; time-delayed uncertain deals; AI
   competitors/owners; ownership & acquisitions. Prove the loop is FUN. ← do now.
2. **Asset-based city.** Load GLB model families; map (use,tier)→model via
   InstancedMesh+LOD; place by the economy; add landmark sets. The "sellable"
   visual jump — done once the loop is proven.
3. **Couple economy ↔ city + life.** Growth/decline → model swaps + construction
   cranes; HQs grow; vacancies; moving traffic/ships/planes on the road network.
4. **Depth & scale.** Financing, M&A, markets, supply chains; persistent 24/7
   server; multiplayer (real + AI in one economy); LOD/streaming for scale.

## The principle
Buy the look; build the economy. The city is the economy's skin, not a renderer
research project. If visuals and gameplay conflict, gameplay wins.
