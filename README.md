# GV — Business Life Simulator (prototype)

A living, persistent business-world simulator. You're a *person* in a real
metropolitan economy ("Bayport") — not a company. Every building has a named
owner with a personality, goals, debts, and problems; you discover situations,
research them under uncertainty, build relationships, and negotiate deals
(buy, finance, take a stake). The city itself is the interface to the economy.

> Early prototype. The economy & negotiation systems are the focus; the 3D city
> is an intentionally rough placeholder (real building art comes later).

## Run it

Requires **Node 20+** and npm.

```bash
npm install          # install dependencies (one time)
npm run dev          # start the client
```

Then open the URL it prints (usually **http://localhost:5173**).

### Controls
- **Drag** to pan, **scroll** to zoom, **right-drag** to orbit/tilt.
- **Click a building** → inspect its owner; Research / Contact / Make Offer / etc.
- Top bar: net worth, time controls (▶ / +1mo / +1yr), Borrow/Repay.
- **📨 panel** (top-left): owners reaching out with deals.

## Layout (npm workspaces monorepo)
- `packages/sim` — pure, deterministic simulation core (economy, city, owners,
  negotiation). No UI.
- `packages/client` — React + Three.js front-end (the 3D city + HUD).
- `docs/` — design docs (`00-EXPERIENCE.md` is the north star; `ROADMAP.md`).

## Useful scripts
```bash
npm run typecheck        # type-check everything
npm run client:build     # production build of the client
```
