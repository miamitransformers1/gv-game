# 04 — Businesses & Industries

## The company model

Every company in the world — yours, AI-owned, or another player's — runs on the same model. Each company has:

- **Revenue** and **expenses**
- **Payroll** (driven by its employees — see [06](06-agents-and-mandates.md))
- **Debt** and debt service
- **Cash reserves**
- **Assets** (equipment, property, inventory, IP, etc.)
- **Reputation**
- **Market share**
- **Growth rate**
- **Customer satisfaction**
- **Employee satisfaction**
- **Competitive position**

A company produces a **financial statement** each game period (income statement, balance sheet, cash flow). These are the player's primary instruments — but they reflect the *past*, while decisions are about the *future*.

## The fundamental company loop

```
   demand (market + economy + reputation)
        → revenue
            → minus expenses, payroll, debt service
                → profit or loss
                    → cash flow
                        → reinvest / pay down debt / distribute / hold
                            → affects assets, capacity, satisfaction, position
                                → affects future demand  ↺
```

Health emerges from this loop. A company in trouble shows it **gradually** — shrinking margins, rising debt, falling satisfaction, declining share — over many periods, which is the mechanical basis of "no overnight ruin."

## Industries behave differently

A core promise: **every industry should feel unique.** Each has a distinct risk/return/effort/cyclicality profile, so the *same* capital behaves differently depending on where you deploy it. This is the main lever that keeps multiple strategies viable (see [13 — Balancing](13-risk-balancing-monetization.md)).

| Industry | Defining traits |
|----------|-----------------|
| **Manufacturing** | Equipment-intensive, supply-chain risk, commodity-cost sensitive |
| **Software** | Talent-dependent, fast growth, low capital, high variance |
| **Retail** | Inventory-dependent, sensitive to consumer trends/confidence |
| **Real Estate** | Interest-rate sensitive, stable cash flow, leverage-driven |
| **Finance** | Market-dependent, leverage opportunities, fragile to shocks |
| **Healthcare** | Regulation-heavy, defensive, slower |
| **Energy** | Commodity-dependent, cyclical, capital-heavy |
| **Construction** | Cyclical demand, project-based, rate-sensitive |

These are implemented as **industry profiles** — parameter sets that tune how the universal company loop responds to the economy (e.g. real estate has high interest-rate sensitivity and low demand volatility; software has high growth ceilings and high talent dependence).

## Owning vs. operating a company

- **Operate** (early game): you're hands-on. Events surface to you; you make most calls. High attention, high control.
- **Own** (later game): you install executives and set mandates; the company largely runs itself and only escalates the big stuff. Lower attention, delegated control, some agency risk.

This **operator → owner** transition *is* the progression curve of the whole game (detailed in [06](06-agents-and-mandates.md)).

## Different paths through business

The design must support many strategies with no single dominant one:
- **Entrepreneur** — start and build companies from scratch.
- **Investor** — buy stakes and assets rather than operate.
- **Real-estate developer** — build a property empire.
- **Corporate operator** — run companies hands-on and climb.
- **Private-equity builder** — acquire and improve businesses.
- **Conglomerate owner** — own many industries at once.
- **Trader** — speculate on markets and commodities.
- **Hybrid** — combine all of the above.

---

Next: how individual businesses roll up into an empire — see [05 — Holding Company & Assets](05-holdings-and-assets.md).
