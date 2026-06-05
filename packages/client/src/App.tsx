import { useEffect, useMemo, useState } from "react";
import { createWorld, tick, advance, formatDate, thePlayer, applyAction, netWorth, holdingsValue, owns, parcelView, parcelAt } from "@gv/sim";
import type { GameEvent, ParcelView, PlayerAction, WorldState } from "@gv/sim";
import { City3D } from "./City3D";

const SEED = 42;
const SPEEDS = { Slow: 800, Normal: 400, Fast: 150 } as const;
type SpeedName = keyof typeof SPEEDS;
type Tile = { row: number; col: number };

const money = (n: number) => `${n < 0 ? "-" : ""}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
const compact = (n: number) => n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${Math.round(n / 1e3)}k`;
const CAT: Record<string, string> = { contract: "tag-contract", deal: "tag-deal", market: "tag-market", fund: "tag-fund", company: "tag-company", bankruptcy: "tag-fail" };
const ZONE_LABEL: Record<string, string> = { downtown: "Downtown office tower", commercial: "Commercial property", industrial: "Warehouse / industrial", residential: "Residential property", undeveloped: "Vacant land" };
const RESP: Record<string, { label: string; cls: string }> = {
  accepted: { label: "Deal closed", cls: "ok" }, counter: { label: "Counteroffer", cls: "warn" },
  rejected: { label: "Rejected", cls: "bad" }, not_interested: { label: "Not interested", cls: "bad" },
  come_back_later: { label: "Come back later", cls: "warn" }, partnership: { label: "Open to partnership", cls: "warn" },
  board_approval: { label: "Needs board approval", cls: "warn" },
};

export function App() {
  const [world, setWorld] = useState<WorldState>(() => createWorld(SEED));
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<SpeedName>("Normal");
  const [showFeed, setShowFeed] = useState(true);
  const [selected, setSelected] = useState<Tile | null>(null);
  const [offerStr, setOfferStr] = useState("");
  const [result, setResult] = useState<{ message?: string; response?: string; counter?: number; note?: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!playing) return;
    const h = setInterval(() => setWorld((w) => tick(w).next), SPEEDS[speed]);
    return () => clearInterval(h);
  }, [playing, speed]);

  const me = thePlayer(world);
  const owned = useMemo(() => new Set(me.properties.map((p) => `${p.row},${p.col}`)), [me.properties]);
  const nw = netWorth(world);

  const parcel = selected ? parcelAt(world, selected.row, selected.col) : undefined;
  const view: ParcelView | null = parcel ? parcelView(world, parcel) : null;
  const isOwned = selected ? owns(world, selected.row, selected.col) : false;
  const holding = selected ? me.properties.find((p) => p.row === selected.row && p.col === selected.col) : undefined;

  // reset the offer box to the midpoint estimate whenever a new lot is selected
  useEffect(() => {
    setResult(null); setErr(null);
    if (view && !view.isPlayer) setOfferStr(String(Math.round((view.value.lo + view.value.hi) / 2)));
  }, [selected?.row, selected?.col]); // eslint-disable-line

  const run = (action: PlayerAction) => {
    const r = applyAction(world, action);
    if (!r.ok) { setErr(r.error ?? "Can't do that."); return; }
    setErr(null); setWorld(r.world); setResult({ message: r.message, response: r.response, counter: r.counter, note: r.note });
  };

  const select = (t: Tile | null) => { setSelected(t); };

  return (
    <div className="game">
      <div className="stage3d">
        <City3D map={world.map} owned={owned} selected={selected} onSelect={select} />
      </div>

      <div className="hud">
        <div className="hud-pill"><b>Bayport</b><span className="muted"> · {formatDate(world.tick, world.startYear)}</span></div>
        <div className="hud-pill">
          <span className="muted">Net worth</span> <b style={{ color: nw >= 250_000 ? "#7fe0a0" : "#e0a07f" }}>{money(nw)}</b>
          <span className="muted"> · cash {money(me.cash)}{me.debt > 0 ? ` · debt ${money(me.debt)}` : ""}{me.properties.length || me.stakes.length ? ` · holdings ${money(holdingsValue(world))} (${me.properties.length} lots${me.stakes.length ? `, ${me.stakes.length} stakes` : ""})` : ""} · rep {me.reputation}</span>
        </div>
        <div className="hud-spacer" />
        <div className="hud-pill controls">
          <button onClick={() => setPlaying((p) => !p)}>{playing ? "❚❚" : "▶"}</button>
          <button onClick={() => { setPlaying(false); setWorld((w) => advance(w, 30).next); }}>+1mo</button>
          <button onClick={() => { setPlaying(false); setWorld((w) => advance(w, 365).next); }}>+1yr</button>
          {(Object.keys(SPEEDS) as SpeedName[]).map((n) => (
            <button key={n} className={n === speed ? "pill active" : "pill"} onClick={() => setSpeed(n)}>{n[0]}</button>
          ))}
        </div>
        <div className="hud-pill controls">
          <button onClick={() => run({ type: "take_loan", amount: 100_000 })}>Borrow $100k</button>
          <button onClick={() => run({ type: "repay_loan", amount: 100_000 })} disabled={me.debt <= 0}>Repay</button>
          <button onClick={() => setShowFeed((s) => !s)}>{showFeed ? "Hide feed" : "Feed"}</button>
        </div>
      </div>

      {selected && view && (
        <div className="card">
          <div className="card-head">
            <b>{ZONE_LABEL[parcel!.zone] ?? "Property"}</b>
            <button className="card-close" onClick={() => setSelected(null)}>✕</button>
          </div>
          <div className="card-body">
            {view.isPlayer ? (
              <>
                <div className="row"><span className="muted">Owner</span><b>You</b></div>
                <div className="row"><span className="muted">Estimated value</span><b>{compact(view.value.lo)}–{compact(view.value.hi)}</b></div>
                <div className="row"><span className="muted">Status</span><span>{view.status}</span></div>
              </>
            ) : (
              <>
                <div className="row"><span className="muted">Owner</span><b>{view.ownerName}, {view.age}</b></div>
                <div className="row"><span className="muted">Profile</span><span>{view.archetypeLabel} · {view.ambition} ambition · {view.wealth}</span></div>
                <div className="row"><span className="muted">Reputation</span><span style={{ textTransform: "capitalize" }}>{view.repute} · {view.experience}</span></div>
                <div className="row"><span className="muted">Current goal</span><span style={{ color: view.known >= 1 ? "#cfe0ee" : "#7d8794" }}>{view.goal}</span></div>
                <div className="row"><span className="muted">Debt · stress</span><span style={{ textTransform: "capitalize" }}>{view.debtLevel} · {view.stress}</span></div>
                <div className="row"><span className="muted">Est. value</span><b>{view.value.known >= 2 ? "" : "~"}{compact(view.value.lo)}–{compact(view.value.hi)}</b></div>
                <div className="row"><span className="muted">Status</span><span>{view.status}</span></div>
                <div className="row"><span className="muted">Relationship</span><span>{view.relationship > 0 ? `${view.relationship}/100` : "—"}</span></div>
                <div className="news muted">📰 {view.news}</div>
                {view.secrets && (
                  <div className="secrets">
                    <div className="secrets-h">🔍 Due diligence</div>
                    <div>• {view.secrets.loans}</div>
                    {view.secrets.lostCustomer && <div>• {view.secrets.lostCustomer}</div>}
                    {view.secrets.lawsuit && <div>• {view.secrets.lawsuit}</div>}
                    {view.secrets.occupancy && <div>• {view.secrets.occupancy}</div>}
                    {view.secrets.motivation && <div className="secrets-mot">• {view.secrets.motivation}</div>}
                  </div>
                )}
                <div className={`opp ${view.opportunity.includes("pressure") || view.opportunity.includes("deal is possible") ? "hot" : ""}`}>{view.opportunity}</div>
              </>
            )}

            {isOwned && holding && (
              <div className="row" style={{ marginTop: 8 }}><span className="muted">Your unrealized P/L</span>
                <b style={{ color: parcel!.value - holding.purchasePrice >= 0 ? "#7fe0a0" : "#e0a07f" }}>{money(parcel!.value - holding.purchasePrice)}</b>
              </div>
            )}

            {result && (
              <div className={`resp ${result.response ? RESP[result.response]?.cls ?? "" : ""}`}>
                {result.response && <b>{RESP[result.response]?.label ?? result.response}. </b>}{result.message}
                {result.note && <div className="resp-note">{result.note}</div>}
              </div>
            )}
            {err && <div className="card-err">{err}</div>}

            {isOwned ? (
              <div className="card-actions">
                <button className="buy" onClick={() => run({ type: "sell", row: selected.row, col: selected.col })}>Sell to a buyer (~{compact(parcel!.value * 0.96)})</button>
              </div>
            ) : (
              <>
                <div className="card-actions">
                  <button onClick={() => run({ type: "research", row: selected.row, col: selected.col })}>Research ($3k)</button>
                  <button onClick={() => run({ type: "contact", row: selected.row, col: selected.col })}>Contact owner</button>
                  <button onClick={() => setSelected(null)}>Wait</button>
                </div>
                <div className="offer">
                  <span className="muted">Offer</span>
                  <input value={offerStr} onChange={(e) => setOfferStr(e.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" />
                  <button className="buy" onClick={() => run({ type: "offer", row: selected.row, col: selected.col, amount: Number(offerStr) })}>Make offer</button>
                </div>
                <div className="card-actions">
                  <button onClick={() => run({ type: "offer_financing", row: selected.row, col: selected.col, amount: Number(offerStr) })}>Offer financing (30% down)</button>
                  <button onClick={() => run({ type: "buy_stake", row: selected.row, col: selected.col, amount: Math.round(Number(offerStr) * 0.25) })}>Buy 25% stake (~{compact(Number(offerStr) * 0.25)})</button>
                </div>
                {result?.response === "counter" && result.counter != null && (
                  <button className="counter" onClick={() => run({ type: "offer", row: selected.row, col: selected.col, amount: result.counter! })}>Accept counter — {money(result.counter)}</button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {world.inbox.length > 0 && (
        <div className="inbox-panel">
          <div className="inbox-head">📨 Owners reaching out · {world.inbox.length}</div>
          {world.inbox.slice(0, 6).map((it) => (
            <button key={it.id} className="inbox-item" onClick={() => select({ row: it.row, col: it.col })}>{it.text}</button>
          ))}
        </div>
      )}

      {showFeed && (
        <div className="feed-panel">
          <div className="feed-panel-head"><b>The world — live</b><button className="card-close" onClick={() => setShowFeed(false)}>✕</button></div>
          <div className="feed">
            {world.log.slice(0, 30).map((e: GameEvent, i) => (
              <div key={i} className="feed-item">
                <span className="feed-day">d{e.tick}</span>
                <span className={`feed-tag ${CAT[e.category ?? "company"] ?? "tag-company"}`}>{(e.category ?? "world").slice(0, 8).toUpperCase()}</span>
                <span className="feed-msg">{e.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="hint-bar muted">
        Click a building — every one has an <b style={{ color: "#fff" }}>owner</b>. Find someone with a reason to deal, research them, and negotiate. Watch the feed for distress and rivals.
      </div>
    </div>
  );
}
