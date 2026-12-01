import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeftRight, Tag, Zap } from "lucide-react";
import { CONFIG } from "../config";
import { CARD_BY_ID, RARITIES, RARITY_META, type Rarity } from "../data/cards";
import { TIERS, TIER_BY_ID, type TierId } from "../data/tiers";
import { mockDraw, certOf } from "../lib/gacha";
import { LIST_FEE, useVault } from "../lib/vault";
import { ago, money } from "../lib/format";
import { rng, walk, walletOf } from "../lib/random";
import { randomHex } from "../lib/fair";
import { useNow } from "../lib/useNow";
import { CardTile } from "../components/CardTile";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { DemoTag, LiveDot, PageHead } from "../components/ui";

interface Listing {
  id: string;
  cardId: string;
  tier: TierId;
  grade: number;
  value: number;
  price: number;
  seller: string;
  at: number;
}
type Sort = "deal" | "low" | "high" | "new";

function makeListing(r: () => number, at: number): Listing {
  const tier = TIERS[Math.min(5, Math.floor(Math.pow(r(), 1.6) * 6))].id;
  const d = mockDraw(tier, r);
  return { id: randomHex(5), cardId: d.card.id, tier, grade: d.grade, value: d.value, price: Math.round(d.value * (0.92 + r() * 0.38) * 100) / 100, seller: walletOf(r), at };
}

function FloorChart() {
  const data = useMemo(() => {
    const base: Record<Rarity, number> = { common: 9, uncommon: 18, rare: 42, epic: 96, legendary: 310 };
    const series = Object.fromEntries(RARITIES.map((r, i) => [r, walk(901 + i, 30, base[r] * 0.8, base[r], base[r] * 0.06, 1)]));
    return Array.from({ length: 30 }, (_, d) => ({ d: d - 29, ...Object.fromEntries(RARITIES.map((r) => [r, Math.round(series[r][d] * 100) / 100])) }));
  }, []);
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="font-display font-extrabold">Floor by rarity · Gold finish</p>
        <DemoTag />
      </div>
      <div className="mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 4, left: -14, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="d" tickFormatter={(d: number) => (d === 0 ? "now" : `${d}d`)} tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} interval={9} />
            <YAxis scale="log" domain={["auto", "auto"]} tickFormatter={(v: number) => `$${Math.round(v)}`} tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
              labelFormatter={(d: number) => (d === 0 ? "Today" : `${-d} days ago`)}
              formatter={(v: number, k: string) => [money(v), RARITY_META[k as Rarity].label]}
            />
            {RARITIES.map((r) => (
              <Line key={r} type="monotone" dataKey={r} stroke={RARITY_META[r].color} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function Trade() {
  const vault = useVault();
  const toast = useToast();
  const openWallet = useWallet();
  const now = useNow(5000);
  const [listings, setListings] = useState<Listing[]>(() => {
    const r = rng(77_2026);
    const t = Date.now();
    return Array.from({ length: 36 }, (_, i) => makeListing(r, t - i * 260_000 - r() * 200_000));
  });
  const [sales, setSales] = useState<(Listing & { soldAt: number })[]>(() => {
    const r = rng(5150);
    const t = Date.now();
    return Array.from({ length: 6 }, (_, i) => ({ ...makeListing(r, t), soldAt: t - (i + 1) * 95_000 }));
  });
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [tier, setTier] = useState<TierId | "all">("all");
  const [sort, setSort] = useState<Sort>("deal");

  // A live market: listings arrive, some sell.
  const listRef = useRef(listings);
  listRef.current = listings;
  useEffect(() => {
    const id = setInterval(() => {
      let next = [makeListing(Math.random, Date.now()), ...listRef.current];
      if (Math.random() < 0.5 && next.length > 20) {
        const k = 1 + Math.floor(Math.random() * (next.length - 1));
        const sold = next[k];
        next = next.filter((_, i) => i !== k);
        setSales((s) => [{ ...sold, soldAt: Date.now() }, ...s].slice(0, 8));
      }
      setListings(next.slice(0, 48));
    }, 7000);
    return () => clearInterval(id);
  }, []);

  const mine = vault.binder.filter((o) => o.list);
  const shown = useMemo(() => {
    const l = listings.filter((x) => (rarity === "all" || CARD_BY_ID[x.cardId].rarity === rarity) && (tier === "all" || x.tier === tier));
    if (sort === "low") l.sort((a, b) => a.price - b.price);
    else if (sort === "high") l.sort((a, b) => b.price - a.price);
    else if (sort === "new") l.sort((a, b) => b.at - a.at);
    else l.sort((a, b) => a.price / a.value - b.price / b.value);
    return l;
  }, [listings, rarity, tier, sort]);

  const buy = (x: Listing) => {
    if (!CONFIG.DEMO_MODE) return openWallet();
    const ok = vault.buy({ cardId: x.cardId, tier: x.tier, grade: x.grade, value: x.value, cert: certOf(randomHex(8)) }, x.price);
    if (!ok) return toast("Not enough demo credits");
    setListings((l) => l.filter((y) => y.id !== x.id));
    setSales((s) => [{ ...x, soldAt: Date.now() }, ...s].slice(0, 8));
    toast(`Bought ${CARD_BY_ID[x.cardId].name} for ${money(x.price)}`);
  };

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Trade" icon={<ArrowLeftRight className="h-3.5 w-3.5" />} title="The card market" sub={`Buy graded cards from other collectors or list your own. Every listing shows its vault value, so you always know the instant-buyback floor (${Math.round(CONFIG.buybackRate * 100)}%).`}>
        <DemoTag className="self-start md:self-auto" />
      </PageHead>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02] p-1">
              {(["all", ...RARITIES] as const).map((r) => (
                <button key={r} onClick={() => setRarity(r)} className={`seg shrink-0 ${rarity === r ? "seg-on" : ""}`}>
                  {r === "all" ? "All" : RARITY_META[r].label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 sm:ml-auto">
              <select value={tier} onChange={(e) => setTier(e.target.value as TierId | "all")} className="input !w-auto" aria-label="Finish">
                <option value="all" className="bg-surface">All finishes</option>
                {TIERS.map((t) => (
                  <option key={t.id} value={t.id} className="bg-surface">
                    {t.name}
                  </option>
                ))}
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input !w-auto" aria-label="Sort listings">
                <option value="deal" className="bg-surface">Best deal</option>
                <option value="low" className="bg-surface">Price: low</option>
                <option value="high" className="bg-surface">Price: high</option>
                <option value="new" className="bg-surface">Newest</option>
              </select>
            </div>
          </div>

          {mine.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold">Your listings</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {mine.map((o) => (
                  <CardTile
                    key={o.uid}
                    cardId={o.cardId}
                    tier={o.tier}
                    grade={o.grade}
                    value={o.value}
                    badge={<span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-bg">You</span>}
                    footer={
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-primary">{money(o.list!.price)}</span>
                        <button onClick={() => vault.unlist(o.uid)} className="btn-ghost !px-2.5 !py-1.5 text-xs">
                          Cancel
                        </button>
                      </div>
                    }
                  />
                ))}
              </div>
            </div>
          )}

          <motion.div layout className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence initial={false}>
              {shown.map((x) => {
                const prem = (x.price / x.value - 1) * 100;
                return (
                  <motion.div key={x.id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }}>
                    <CardTile
                      cardId={x.cardId}
                      tier={x.tier}
                      grade={x.grade}
                      value={x.value}
                      footer={
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                            <span className="truncate font-mono">{x.seller}</span>
                            <span className={prem <= 5 ? "font-semibold text-up" : ""}>{prem >= 0 ? `+${prem.toFixed(0)}%` : `${prem.toFixed(0)}%`} vs value</span>
                          </div>
                          <button onClick={() => buy(x)} className="btn-primary mt-2 w-full !py-2 text-xs">
                            Buy · {money(x.price)}
                          </button>
                        </div>
                      }
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
          {shown.length === 0 && <p className="mt-10 text-center text-muted">No listings match these filters.</p>}
        </div>

        <aside className="space-y-5">
          <div className="card p-5">
            <p className="font-display font-extrabold">Selling a card?</p>
            <div className="mt-3 space-y-3 text-sm">
              <div className="flex gap-3">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>
                  <span className="font-semibold">Instant buyback</span>
                  <span className="text-muted"> · {Math.round(CONFIG.buybackRate * 100)}% of vault value, credited immediately.</span>
                </p>
              </div>
              <div className="flex gap-3">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <p>
                  <span className="font-semibold">List it</span>
                  <span className="text-muted"> · set your price, pay a {LIST_FEE * 100}% fee when it sells. Usually beats the buyback.</span>
                </p>
              </div>
            </div>
            <Link to="/collection" className="btn-ghost mt-4 w-full">
              List from your binder
            </Link>
          </div>

          <FloorChart />

          <div className="card overflow-hidden">
            <p className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-3 font-display font-extrabold">
              <LiveDot /> Recent sales
            </p>
            <ul className="divide-y divide-white/[0.04]">
              <AnimatePresence initial={false}>
                {sales.map((s) => (
                  <motion.li key={s.id + s.soldAt} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold" style={{ color: RARITY_META[CARD_BY_ID[s.cardId].rarity].color }}>
                        {CARD_BY_ID[s.cardId].name}
                      </p>
                      <p className="text-[11px] text-muted">
                        {TIER_BY_ID[s.tier].name} · VG {s.grade} · {ago(s.soldAt, now)}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold">{money(s.price)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
