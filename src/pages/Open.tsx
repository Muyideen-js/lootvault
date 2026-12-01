import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, FastForward, Film, Layers, Package, Plus, RotateCcw, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { CONFIG } from "../config";
import { CARDS, CARD_BY_ID, RARITIES, RARITY_META } from "../data/cards";
import { TIERS, TIER_BY_ID, type TierId } from "../data/tiers";
import { useVault, type Exit, type Pending } from "../lib/vault";
import { drawFrom, GRADE_LABEL, certOf } from "../lib/gacha";
import { randomHex } from "../lib/fair";
import { money, ago, credits } from "../lib/format";
import { rng } from "../lib/random";
import { useNow } from "../lib/useNow";
import { PackRip } from "../components/PackRip";
import { Reel } from "../components/Reel";
import { PackArt } from "../components/PackArt";
import { cardUrl } from "../components/CardArt";
import { OddsTable } from "../components/OddsTable";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { DemoTag, RarityPill, TierPill } from "../components/ui";

type Phase = "idle" | "drawing" | "choice" | "settled";
type Mode = "rip" | "reel";

const isTier = (t: string | null): t is TierId => !!t && t in TIER_BY_ID;

function TierPicker({ tier, setTier, disabled }: { tier: TierId; setTier: (t: TierId) => void; disabled: boolean }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {TIERS.map((t) => {
        const on = t.id === tier;
        return (
          <button
            key={t.id}
            disabled={disabled}
            onClick={() => setTier(t.id)}
            className={`flex shrink-0 items-center gap-3 rounded-2xl border p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 lg:w-full ${
              on ? "border-primary/60 bg-primary/10" : "border-white/[0.07] bg-surface hover:border-white/20"
            }`}
            aria-pressed={on}
          >
            <PackArt tier={t.id} foil={false} className="w-9" />
            <span className="pr-2">
              <span className="block font-display font-extrabold leading-tight">{t.name}</span>
              <span className="font-mono text-xs font-bold text-primary">${t.price.toLocaleString("en-US")}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Receipt({ p }: { p: Pending }) {
  const q = new URLSearchParams({ hash: p.serverHash, client: p.clientSeed, nonce: String(p.nonce), tier: p.tier });
  return (
    <div className="mt-4 rounded-xl border border-white/[0.07] bg-bg/50 p-3 text-left font-mono text-[11px] text-muted">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-sans text-xs font-semibold text-ink">
          <ShieldCheck className="h-3.5 w-3.5 text-up" /> Fair receipt
        </span>
        <Link to={`/fair?${q.toString()}`} className="font-sans text-xs font-semibold text-primary hover:underline">
          Verify →
        </Link>
      </div>
      <p className="mt-2 truncate">server hash {p.serverHash}</p>
      <p className="truncate">
        client {p.clientSeed} · nonce {p.nonce} · roll {p.roll.toFixed(6)}
      </p>
      <p className="truncate">cert {certOf(p.digest)}</p>
    </div>
  );
}

export default function Open() {
  const vault = useVault();
  const toast = useToast();
  const openWallet = useWallet();
  const now = useNow(5000);
  const [params, setParams] = useSearchParams();
  const [tier, setTierState] = useState<TierId>(() => {
    const t = params.get("tier");
    return isTier(t) ? t : "gold";
  });
  const [mode, setMode] = useState<Mode>("rip");
  const [fast, setFast] = useState(false);
  const [phase, setPhase] = useState<Phase>(() => (vault.pending ? "choice" : "idle"));
  const [current, setCurrent] = useState<Pending | null>(vault.pending);
  const [revealed, setRevealed] = useState<Pending | null>(null);
  const [settledAs, setSettledAs] = useState<Exit | null>(null);
  const [preview, setPreview] = useState(false);
  const [run, setRun] = useState(0);
  const [resumed, setResumed] = useState(() => !!vault.pending);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  // Resume an unsettled pull (e.g. after a reload): it is offered back, never lost.
  useEffect(() => {
    if (vault.pending && phase === "idle") {
      setCurrent(vault.pending);
      setTierState(vault.pending.tier);
      setPhase("choice");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setTier = (t: TierId) => {
    setTierState(t);
    setParams({ tier: t }, { replace: true });
  };
  const t = TIER_BY_ID[tier];

  const faces = useMemo(() => {
    const r = rng(run * 97 + tier.length);
    return Array.from({ length: 16 }, () => {
      const roll = r() * 100;
      const rr = roll < 8 ? "legendary" : roll < 20 ? "epic" : roll < 40 ? "rare" : roll < 65 ? "uncommon" : "common";
      const pool = CARDS.filter((c) => c.rarity === rr);
      return cardUrl(pool[Math.floor(r() * pool.length)]);
    });
  }, [run, tier]);

  const start = useCallback(
    (asPreview: boolean) => {
      let p: Pending;
      if (asPreview) {
        const server = randomHex(32);
        const d = drawFrom(tier, server, "preview", 1);
        p = { ...d, uid: "preview", at: Date.now(), nonce: 1, serverHash: "", clientSeed: "preview" };
      } else {
        const res = vault.open(tier);
        if (typeof res === "string") {
          toast(res);
          return;
        }
        p = res;
      }
      setPreview(asPreview);
      setResumed(false);
      setCurrent(p);
      setRevealed(null);
      setSettledAs(null);
      setRun((n) => n + 1);
      setPhase("drawing");
      // The draw "lands" after a beat, as it would waiting on chain.
      timer.current = setTimeout(() => setRevealed(p), fast ? 350 : 1200);
    },
    [tier, vault, toast, fast],
  );

  const onOpen = () => {
    if (!CONFIG.DEMO_MODE) {
      openWallet();
      return;
    }
    start(false);
  };

  const done = useCallback(() => setPhase("choice"), []);

  const settle = (exit: Exit) => {
    vault.settle(exit);
    setSettledAs(exit);
    setPhase("settled");
    if (current) {
      const name = current.card.name;
      toast(exit === "sell" ? `Sold back for ${money(current.value * CONFIG.buybackRate)}` : exit === "stake" ? `${name} is staked` : `${name} added to your binder`);
    }
  };

  const reset = () => {
    setPhase("idle");
    setCurrent(null);
    setRevealed(null);
    setSettledAs(null);
    setPreview(false);
    setResumed(false);
    setRun((n) => n + 1);
  };

  const busy = phase === "drawing" || phase === "choice";
  const m = current ? RARITY_META[current.rarity] : null;
  const session = vault.history.slice(0, 6);

  return (
    <div className="container-x pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <Package className="h-3.5 w-3.5" /> Open a pack <DemoTag className="ml-1" />
          </span>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Rip it.</h1>
        </div>
        {CONFIG.DEMO_MODE ? (
          <div className="card flex items-center gap-4 self-start px-4 py-3 sm:self-auto">
            <Coins className="h-6 w-6 text-primary" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted">Demo credits</p>
              <p className="font-mono text-xl font-bold tabular-nums">{credits(vault.balance)}</p>
            </div>
            <button onClick={vault.topUp} className="btn-ghost !px-3 !py-2 text-xs" aria-label="Add 1,000 demo credits">
              <Plus className="h-3.5 w-3.5" /> $1,000
            </button>
          </div>
        ) : (
          <button onClick={openWallet} className="btn-primary self-start">
            <Wallet className="h-4 w-4" /> Connect to open
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[210px_minmax(0,1fr)_320px]">
        <div>
          <p className="mb-2 hidden font-mono text-[11px] uppercase tracking-wider text-muted lg:block">Tier</p>
          <TierPicker tier={tier} setTier={setTier} disabled={busy} />
        </div>

        {/* Stage */}
        <div className="card relative overflow-hidden p-4 sm:p-6">
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full opacity-25 blur-[90px]" style={{ background: m?.color ?? t.a }} />
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1" role="group" aria-label="Reveal style">
              <button disabled={busy} onClick={() => setMode("rip")} className={`seg flex items-center gap-1.5 ${mode === "rip" ? "seg-on" : ""}`} aria-pressed={mode === "rip"}>
                <Sparkles className="h-3.5 w-3.5" /> Rip
              </button>
              <button disabled={busy} onClick={() => setMode("reel")} className={`seg flex items-center gap-1.5 ${mode === "reel" ? "seg-on" : ""}`} aria-pressed={mode === "reel"}>
                <Film className="h-3.5 w-3.5" /> Reel
              </button>
            </div>
            <button onClick={() => setFast((v) => !v)} className={`seg flex items-center gap-1.5 border border-white/10 ${fast ? "seg-on" : ""}`} aria-pressed={fast}>
              <FastForward className="h-3.5 w-3.5" /> Fast reveal
            </button>
          </div>

          <div className="relative mt-4">
            {mode === "rip" || phase === "idle" || !current ? (
              <PackRip
                key={`rip-${run}`}
                tier={current?.tier ?? tier}
                ripping={phase !== "idle"}
                draw={phase === "drawing" ? revealed : current}
                fast={fast}
                instant={resumed}
                onDone={done}
              />
            ) : (
              <div className="flex min-h-[440px] flex-col items-center justify-center">
                <Reel
                  key={`reel-${run}`}
                  spinning={phase === "drawing"}
                  landing={!!revealed}
                  onLanded={done}
                  faces={faces}
                  winner={current ? cardUrl(CARD_BY_ID[current.card.id]) : null}
                  glow={m?.color}
                  landMs={fast ? 1600 : 4600}
                />
                {phase !== "drawing" && current && (
                  <p className="mt-4 font-display text-xl font-extrabold" style={{ color: m?.color }}>
                    {current.card.name} · VG {current.grade}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="relative mx-auto mt-2 max-w-xl text-center">
            <AnimatePresence mode="wait">
              {phase === "idle" && (
                <motion.div key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <button onClick={onOpen} className="btn-primary w-full !py-4 text-base sm:w-auto sm:!px-10">
                    {CONFIG.DEMO_MODE ? `Open ${t.name} · $${t.price.toLocaleString("en-US")}` : `Connect to open ${t.name}`}
                  </button>
                  {!CONFIG.DEMO_MODE && (
                    <button onClick={() => start(true)} className="btn-ghost mt-2 w-full sm:ml-2 sm:mt-0 sm:w-auto">
                      Preview a rip
                    </button>
                  )}
                  <p className="mt-3 text-xs text-muted">One graded foil card per pack · Legendary odds {t.odds.legendary}%</p>
                </motion.div>
              )}
              {phase === "drawing" && (
                <motion.p key="drawing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
                  Drawing from the committed seed…
                </motion.p>
              )}
              {phase === "choice" && current && (
                <motion.div key="choice" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <RarityPill r={current.rarity} />
                    <TierPill t={current.tier} />
                    <span className="chip">
                      VG {current.grade} · {GRADE_LABEL[current.grade]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-muted">
                    Vault value <span className="font-mono font-bold text-ink">{money(current.value)}</span>
                    {!preview && (
                      <>
                        {" "}
                        · paid <span className="font-mono">${TIER_BY_ID[current.tier].price.toLocaleString("en-US")}</span>
                      </>
                    )}
                  </p>
                  {preview ? (
                    <div className="mt-4">
                      <p className="text-sm text-muted">At launch you keep it, sell it back or stake it from your wallet.</p>
                      <div className="mt-3 flex justify-center gap-2">
                        <button onClick={openWallet} className="btn-primary">
                          <Wallet className="h-4 w-4" /> Connect wallet
                        </button>
                        <button onClick={reset} className="btn-ghost">
                          Done
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-2 sm:grid-cols-3">
                      <button onClick={() => settle("keep")} className="btn-ghost !py-3">
                        Keep
                      </button>
                      <button onClick={() => settle("sell")} className="btn-primary !py-3">
                        Sell back · {money(current.value * CONFIG.buybackRate)}
                      </button>
                      <button onClick={() => settle("stake")} className="btn-accent !py-3">
                        <Layers className="h-4 w-4" /> Stake it
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
              {phase === "settled" && current && (
                <motion.div key="settled" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="font-display text-lg font-extrabold">
                    {settledAs === "keep" && "Kept. It is in your binder."}
                    {settledAs === "sell" && `Sold back. ${money(current.value * CONFIG.buybackRate)} credited.`}
                    {settledAs === "stake" && "Kept and staked. It is earning now."}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button onClick={() => start(false)} className="btn-primary">
                      <RotateCcw className="h-4 w-4" /> Open another {TIER_BY_ID[tier].name}
                    </button>
                    <button onClick={reset} className="btn-ghost">
                      Change tier
                    </button>
                    {settledAs !== "sell" && (
                      <Link to={settledAs === "stake" ? "/stake" : "/collection"} className="btn-ghost">
                        {settledAs === "stake" ? "View stake" : "View binder"}
                      </Link>
                    )}
                  </div>
                  <Receipt p={current} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Side */}
        <div className="space-y-5">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display font-extrabold">{t.name} odds</p>
              <Link to="/packs" className="text-xs font-semibold text-primary hover:underline">
                All tiers
              </Link>
            </div>
            <OddsTable tier={t} compact />
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="font-display font-extrabold">Your pulls</p>
              <span className="font-mono text-[11px] text-muted">{vault.stats.opened} opened</span>
            </div>
            {session.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Nothing yet. Your last six pulls show here.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {session.map((h) => (
                  <li key={h.uid} className="flex items-center gap-3">
                    <img src={cardUrl(CARD_BY_ID[h.cardId])} alt="" className="h-10 w-7 shrink-0 rounded" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold" style={{ color: RARITY_META[h.rarity].color }}>
                        {CARD_BY_ID[h.cardId].name}
                      </p>
                      <p className="text-[11px] text-muted">
                        {TIER_BY_ID[h.tier].name} · {h.exit ?? "unsettled"} · {ago(h.at, now)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold">{money(h.value)}</span>
                  </li>
                ))}
              </ul>
            )}
            {vault.stats.opened > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-center">
                {RARITIES.slice(2)
                  .reverse()
                  .map((r) => (
                    <div key={r}>
                      <p className="font-mono text-sm font-bold" style={{ color: RARITY_META[r].color }}>
                        {vault.history.filter((h) => h.rarity === r).length}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-muted">{RARITY_META[r].label}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="card p-5 text-sm">
            <p className="flex items-center gap-2 font-display font-extrabold">
              <ShieldCheck className="h-4 w-4 text-up" /> Current seed
            </p>
            <dl className="mt-3 space-y-1.5 font-mono text-[11px] text-muted">
              <div className="flex justify-between gap-3">
                <dt>server hash</dt>
                <dd className="truncate text-ink">{vault.seed.hash.slice(0, 20)}…</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>client seed</dt>
                <dd className="truncate text-ink">{vault.seed.client}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>next nonce</dt>
                <dd className="text-ink">{vault.seed.nonce + 1}</dd>
              </div>
            </dl>
            <Link to="/fair" className="mt-3 inline-block text-xs font-semibold text-primary hover:underline">
              Change seeds or verify →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
