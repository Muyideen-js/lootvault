import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Layers, Search, Tag, X } from "lucide-react";
import { CONFIG } from "../config";
import { CARDS, CARD_BY_ID, RARITIES, RARITY_META, SETS, type Rarity, type SetId } from "../data/cards";
import { TIER_BY_ID } from "../data/tiers";
import { LIST_FEE, LOCKS, useVault, type LockId, type Owned } from "../lib/vault";
import { GRADE_LABEL } from "../lib/gacha";
import { money } from "../lib/format";
import { CardTile } from "../components/CardTile";
import { FoilCard } from "../components/CardArt";
import { useToast } from "../components/Toast";
import { DemoTag, PageHead, RarityPill, Stat, TierPill } from "../components/ui";

type Sort = "newest" | "value" | "rarity";

function CardModal({ o, onClose }: { o: Owned; onClose: () => void }) {
  const vault = useVault();
  const toast = useToast();
  const card = CARD_BY_ID[o.cardId];
  const [price, setPrice] = useState(() => (Math.round(o.value * 1.1 * 100) / 100).toFixed(2));
  const [lock, setLock] = useState<LockId>("flex");
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const p = parseFloat(price);
  const validPrice = Number.isFinite(p) && p > 0;

  return (
    <motion.div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={card.name}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-surface p-5 sm:rounded-3xl sm:p-7"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-ink" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="grid gap-6 sm:grid-cols-[minmax(0,240px)_1fr]">
          <div className="mx-auto w-full max-w-[240px]">
            <FoilCard cardId={o.cardId} tier={o.tier} width="100%" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <RarityPill r={card.rarity} />
              <TierPill t={o.tier} />
              {o.stake && <span className="chip !text-accent">Staked</span>}
              {o.list && <span className="chip !text-primary">Listed {money(o.list.price)}</span>}
            </div>
            <h2 className="mt-3 font-display text-3xl font-extrabold">{card.name}</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Vault value", money(o.value)],
                ["Grade", `VG ${o.grade} · ${GRADE_LABEL[o.grade]}`],
                ["Finish", `${TIER_BY_ID[o.tier].name} foil`],
                ["Set", `${SETS.find((s) => s.id === card.set)!.name} · ${String(card.no).padStart(3, "0")}/020`],
                ["Certificate", o.cert],
                ["From", o.source === "pack" ? "Pack pull" : o.source === "market" ? "Market" : "Starter binder"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/[0.03] px-3 py-2">
                  <dt className="text-[11px] uppercase tracking-wider text-muted">{k}</dt>
                  <dd className="mt-0.5 truncate font-semibold">{v}</dd>
                </div>
              ))}
            </dl>

            {o.stake ? (
              <p className="mt-5 rounded-xl border border-accent/30 bg-accent/10 p-3 text-sm">
                This card is staked. Manage it on the{" "}
                <Link to="/stake" className="font-semibold text-accent underline">
                  Stake page
                </Link>
                .
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                <button
                  onClick={() => {
                    vault.sellCard(o.uid);
                    toast(`Sold back for ${money(o.value * CONFIG.buybackRate)}`);
                    onClose();
                  }}
                  className="btn-primary w-full"
                >
                  Sell back now · {money(o.value * CONFIG.buybackRate)}
                </button>
                <div className="rounded-xl border border-white/[0.07] p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Layers className="h-4 w-4 text-accent" /> Stake
                  </p>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <select value={lock} onChange={(e) => setLock(e.target.value as LockId)} className="input sm:flex-1" aria-label="Lock period">
                      {(Object.keys(LOCKS) as LockId[]).map((l) => (
                        <option key={l} value={l} className="bg-surface">
                          {LOCKS[l].label} · {LOCKS[l].boost}×
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        vault.stake(o.uid, lock);
                        toast(`${card.name} is staked`);
                        onClose();
                      }}
                      className="btn-accent"
                    >
                      Stake card
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.07] p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Tag className="h-4 w-4 text-primary" /> {o.list ? "Listed on the market" : "List on the market"}
                  </p>
                  {o.list ? (
                    <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                      <span className="text-muted">
                        Asking <span className="font-mono font-bold text-ink">{money(o.list.price)}</span>
                      </span>
                      <button onClick={() => vault.unlist(o.uid)} className="btn-ghost !py-2">
                        Cancel listing
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="mt-2 flex gap-2">
                        <label className="relative flex-1">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span>
                          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" className="input !pl-7 font-mono" aria-label="Asking price" />
                        </label>
                        <button
                          disabled={!validPrice}
                          onClick={() => {
                            vault.list(o.uid, p);
                            toast(`${card.name} listed for ${money(p)}`);
                            onClose();
                          }}
                          className="btn-ghost"
                        >
                          List
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11px] text-muted">
                        {LIST_FEE * 100}% market fee. You receive {validPrice ? money(p * (1 - LIST_FEE)) : "—"}. Priced near vault value, demo buyers find it in seconds.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Collection() {
  const vault = useVault();
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [set, setSet] = useState<SetId | "all">("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const binder = vault.binder;
  const total = binder.reduce((a, o) => a + o.value, 0);
  const shown = useMemo(() => {
    const list = binder.filter((o) => {
      const c = CARD_BY_ID[o.cardId];
      return (rarity === "all" || c.rarity === rarity) && (set === "all" || c.set === set) && c.name.toLowerCase().includes(q.toLowerCase());
    });
    if (sort === "value") list.sort((a, b) => b.value - a.value);
    else if (sort === "rarity") list.sort((a, b) => RARITIES.indexOf(CARD_BY_ID[b.cardId].rarity) - RARITIES.indexOf(CARD_BY_ID[a.cardId].rarity) || b.value - a.value);
    else list.sort((a, b) => b.at - a.at);
    return list;
  }, [binder, rarity, set, sort, q]);

  const owned = new Set(binder.map((o) => o.cardId));
  const best = binder.reduce<Owned | null>((b, o) => (!b || o.value > b.value ? o : b), null);
  const openCard = binder.find((o) => o.uid === openId) ?? null;

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Collection" icon={<BookOpen className="h-3.5 w-3.5" />} title="Your binder" sub="Every card you keep lands here with its grade, finish and vault value. Tap a card to sell it back, stake it or list it.">
        <DemoTag className="self-start md:self-auto" />
      </PageHead>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Cards" value={binder.length} sub={`${owned.size} of ${CARDS.length} unique`} />
        <Stat label="Binder value" value={money(total)} accent sub={`Buyback ${money(total * CONFIG.buybackRate)}`} />
        <Stat label="Staked" value={binder.filter((o) => o.stake).length} sub={<Link to="/stake" className="text-primary hover:underline">Manage stake →</Link>} />
        <Stat label="Best card" value={best ? money(best.value) : "—"} sub={best ? CARD_BY_ID[best.cardId].name : "Open a pack"} />
      </div>

      {/* Set completion */}
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {SETS.map((s) => {
          const have = CARDS.filter((c) => c.set === s.id && owned.has(c.id)).length;
          return (
            <div key={s.id} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="font-display font-extrabold">{s.name}</p>
                <span className="font-mono text-xs text-muted">{have}/20</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" initial={{ width: 0 }} animate={{ width: `${(have / 20) * 100}%` }} transition={{ duration: 0.8 }} />
              </div>
              <div className="mt-3 flex gap-1">
                {CARDS.filter((c) => c.set === s.id).map((c) => (
                  <span
                    key={c.id}
                    title={c.name}
                    className="h-2 flex-1 rounded-sm"
                    style={{ background: owned.has(c.id) ? RARITY_META[c.rarity].color : "rgba(255,255,255,0.06)" }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-2 lg:flex-row lg:items-center">
        <label className="relative lg:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your binder" className="input !pl-9" aria-label="Search your binder" />
        </label>
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02] p-1">
          {(["all", ...RARITIES] as const).map((r) => (
            <button key={r} onClick={() => setRarity(r)} className={`seg shrink-0 ${rarity === r ? "seg-on" : ""}`}>
              {r === "all" ? "All" : RARITY_META[r].label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          <select value={set} onChange={(e) => setSet(e.target.value as SetId | "all")} className="input !w-auto" aria-label="Set">
            <option value="all" className="bg-surface">All sets</option>
            {SETS.map((s) => (
              <option key={s.id} value={s.id} className="bg-surface">
                {s.name}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input !w-auto" aria-label="Sort">
            <option value="newest" className="bg-surface">Newest</option>
            <option value="value" className="bg-surface">Highest value</option>
            <option value="rarity" className="bg-surface">Rarity</option>
          </select>
        </div>
      </div>

      {binder.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-16 text-center">
          <BookOpen className="h-10 w-10 text-muted" />
          <p className="mt-4 font-display text-2xl font-extrabold">Your binder is empty</p>
          <p className="mt-1 text-muted">Open a pack and keep the card to start a collection.</p>
          <Link to="/open" className="btn-primary mt-6">
            Open a pack
          </Link>
        </div>
      ) : shown.length === 0 ? (
        <p className="mt-10 text-center text-muted">No cards match these filters.</p>
      ) : (
        <motion.div layout className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {shown.map((o) => (
            <motion.div key={o.uid} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <CardTile
                cardId={o.cardId}
                tier={o.tier}
                grade={o.grade}
                value={o.value}
                onClick={() => setOpenId(o.uid)}
                badge={
                  o.stake ? (
                    <span className="rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">Staked</span>
                  ) : o.list ? (
                    <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-bg">Listed</span>
                  ) : undefined
                }
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="mt-8 flex justify-center">
        <button
          onClick={() => {
            if (window.confirm("Reset your demo vault? This clears your binder, credits and pulls.")) vault.reset();
          }}
          className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Reset demo vault
        </button>
      </div>

      <AnimatePresence>{openCard && <CardModal key={openCard.uid} o={openCard} onClose={() => setOpenId(null)} />}</AnimatePresence>
    </div>
  );
}
