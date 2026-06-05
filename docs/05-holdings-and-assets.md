# 05 — Holding Company & Asset Ownership

## The holding-company structure

Rather than managing one company forever, the player eventually forms a **holding company** that owns everything. This is the structure that lets the game scale from a broke 18-year-old to a billionaire empire builder without changing genre.

Example — **Gabriel Holdings**:

```
                        ┌───────────────────────┐
                        │    GABRIEL HOLDINGS    │   ← you (the player)
                        │   net worth · cash ·   │
                        │   consolidated P&L     │
                        └───────────┬───────────┘
            ┌───────────────┬───────┼───────────────┬───────────────┐
            ▼               ▼       ▼               ▼               ▼
     ┌────────────┐  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
     │ Manufactur-│  │  Software  │ │ Apartment  │ │ Warehouse  │ │  Public    │
     │  ing Co.   │  │  Startup   │ │ Portfolio  │ │ Portfolio  │ │  Equities  │
     └────────────┘  └────────────┘ └────────────┘ └────────────┘ └────────────┘

   Liabilities at the holding/asset level:  Loans · Mortgages · Bonds
```

**Assets** under the holding company can include operating companies, real-estate portfolios, public equity, cash, and more. **Liabilities** include loans, mortgages, and bonds. The holding company's **net worth** (consolidated assets − liabilities) is the player's headline score.

### Why this matters mechanically
- It gives a **single consolidated view** (net worth, total cash, aggregate risk) on top of many independent businesses.
- It enables **capital allocation across the whole portfolio** — pull cash from a mature manufacturer to fund a startup, or use one company's strength to finance another's expansion.
- It makes **leverage legible** — the player can see total debt vs. total assets, which is the dial behind "no overnight ruin" (see [01 → Decision 3](01-vision-and-gdd.md)).

## Complete economic freedom — the asset classes

The player faces **no artificial restrictions** and can hold many asset classes simultaneously:

| Asset class | Character |
|-------------|-----------|
| **Operating businesses** | Cash flow + management overhead; the core empire |
| **Rental properties / real estate** | Leverage-driven, rate-sensitive, steady income |
| **Land** | Speculative, low yield, optionality |
| **Public stocks** | Liquid, market-driven, passive |
| **Startup investments** | Fat-tailed: mostly zeros, rare huge winners |
| **Factories / warehouses** | Capital-intensive operating assets |
| **Acquired competitors** | Buy rather than build market share |
| **Cash** | Optionality and safety; a *position*, not a default |
| **Bonds** | Income, lower risk, rate-sensitive |
| **Commodities** | Speculation and hedging |

A single player can own a manufacturing company, a software company, apartment buildings, public stock, and startup stakes **at the same time** — and the game should make that coherent rather than overwhelming (see [10 — UI](10-user-interface.md)).

## Asset behavior is what creates strategy

The point of many asset classes is that they have **different shapes** — different liquidity, volatility, leverage, income, attention cost, and correlation to the economy. The capital-allocation skill is matching your asset mix to:
- where each sector is in its cycle,
- how much **attention** you can spare,
- how much **risk / leverage** you can survive,
- and your current **constraints** (cash, reputation, connections).

Because these shapes differ, there is **no single optimal portfolio** — only one that's right for your situation right now (see [13 — Balancing](13-risk-balancing-monetization.md)).

> **Land is also spatial.** Beyond being an asset class, land lives on a shared **map** — specific parcels in specific locations, where location drives value and business performance, and you can see where rivals are building. This deepens real estate into a real discipline (speculation, assembly, blocking, front-running development). It's Phase-2 depth; see [15 — Geography, Land & the Map](15-geography-and-land.md).

---

Next: the people who run all of this for you — see [06 — Agents & Mandates](06-agents-and-mandates.md).
