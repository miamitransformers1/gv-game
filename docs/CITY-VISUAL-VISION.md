# City Visual Vision — a 3D Metropolitan Economy

> **Status: VISION (no code yet). Awaiting Gabriel's approval.** Added 2026-06-04.
>
> This supersedes the isometric-canvas approach. The current 2D iso renderer
> (`CityCanvas.tsx`) is to be **REPLACED**, not polished. It reads as a board
> game / city-builder / miniature; the target is a **true 3D city you fly over.**

## Target
**Looking at a real city from a drone.** A living 3D metropolis where the
skyline *is* the economy. Stylized like Cities: Skylines / SimCity (2013) /
Transport Fever 2 / Google Earth / MS Flight Simulator city views — NOT
photoreal, NOT first-person/GTA, NOT a tile map. The player feels **small**; the
city existed long before them and runs without them.

## Answers to the 10 questions

1. **On login:** a cinematic camera drifting high over the metropolis in soft
   daylight; downtown glass towers, districts, industrial belt, working port
   (cranes, ships), airport (planes), highways with moving traffic, river/coast,
   distance haze — already alive (a crane turning, traffic flowing). Minimal HUD.
   Nothing centered on the player. Feeling: "a real place that doesn't know I exist."
2. **The city:** volumetric 3D buildings (not tiles) in believable districts —
   downtown skyscrapers, midtown mid-rise, neighborhoods, industrial zone, port,
   airport, business parks, shopping districts, suburbs → countryside; real road
   hierarchy (highways/interchanges/arterials/streets) with cars; rivers, parks,
   hills, atmosphere, soft shadows, optional day/night.
3. **Camera:** Google-Earth/Cities-Skylines orbital fly-cam — pan (drag),
   zoom-to-cursor (scroll), orbit (yaw), tilt (pitch, top-down → skyline). Three
   LOD altitudes (Regional/District/Street). Double-click-to-focus, search-to-fly,
   gentle idle drift.
4. **Navigation:** like flying a drone; drag/scroll/orbit/tilt + search bar +
   overlay toggles (Opportunities / For-Sale / My Holdings / Land-Value heat /
   Sector). Spatial, not menu-driven.
5. **Companies = buildings.** HQs/facilities are real 3D structures in the fitting
   district; SIZE = company scale (growth rises into the skyline); industries have
   distinct archetypes so you can read the economy by eye; hover=sign, click=glow,
   your holdings carry a distinct glow.
6. **Opportunities = beacons anchored to places** (For-Sale over a company/parcel,
   pulsing RFP over a client building, land-available shimmer, partner-wanted icon).
   Toggleable overlay; distressed = dark/"For Lease"/stalled-crane buildings you
   spot by looking. Rewards curiosity, never a list.
7. **Economic activity changes the city over time:** company grows → HQ expands;
   project/development won → construction site progresses foundation→crane→finished
   over days; district booms → lots fill, density+land-value rise; port expands →
   terminals/cranes/ships; failure → dark→"For Lease"→sold/demolished; acquisition
   → branding changes; throughput → traffic + lit windows. Visibly different after
   time away. Happens whether or not the player acts.
8. **City → company detail:** click a building → camera focuses + a contextual card
   slides in OVER the city (city still visible) with public info + actions
   (Investigate/Contact/Bid/Offer/Invest/Acquire); "Deep-dive" expands to a fuller
   overlay; closing returns to the world.
9. **City stays primary:** city is the persistent default; all dashboards are
   overlays summoned on top and dismissed back; own numbers behind a "My Office"
   button; minimal floating HUD; navigation is flying to places. Full-screen
   spreadsheet never the front door.
10. **After 100 hours:** the skyline is the player's autobiography — towers they
    built, a district they developed, a port terminal with their branding,
    neighborhoods they funded; they recognize rivals' buildings and remember deals
    by location; the metropolis has visibly transformed from thousands of decisions.
    A real place with history, beautiful enough to want to explore.

## Technical foundation
- **WebGL via Three.js + react-three-fiber.** Replaces the 2D isometric canvas.
- Scale techniques: **GPU instancing** (thousands of buildings), **LOD**, frustum
  culling, **procedural building generation** (stylized, per-district, not modeled,
  not photoreal).
- The 3D city is a **renderer of the economy state** (companies→instances,
  projects→construction, booms→density, events→animations). The existing engine
  stays the brain; this is the new eyes.

## Staging (each step looks like a real 3D city sooner)
- **A — World in 3D:** Three.js scene, orbital fly-camera, procedurally extruded 3D
  buildings in real districts, roads, water, sky/lighting. Stops being isometric.
- **B — Companies & opportunities:** buildings ARE companies (click→card, holdings
  glow); opportunity beacons.
- **C — Living economy:** construction rising over time, growth, vacancy,
  acquisition re-branding, traffic/ambient life.
- **D — Scale & beauty:** instancing/LOD for thousands, bigger region, day/night,
  atmosphere, explore-worthy polish.

**Honest note:** this is a real renderer REBUILD — the largest single piece so far
— but it's the correct foundation. Three.js makes a stylized fly-over 3D metropolis
genuinely achievable; it will not be Cities-Skylines-quality immediately, and the
lushest polish is the long tail (Step D+).
