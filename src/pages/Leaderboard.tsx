import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Medal, Trophy } from "lucide-react";
import { CARD_BY_ID, RARITY_META } from "../data/cards";
import { TIERS, type TierId } from "../data/tiers";
import { mockDraw } from "../lib/gacha";
import { useVault } from "../lib/vault";
import { money, num } from "../lib/format";
import { hashStr, rng, walletOf } from "../lib/random";
import { cardUrl } from "../components/CardArt";
import { DemoTag, LiveDot, PageHead, TierPill } from "../components/ui";

type Board = "hits" | "packs" | "binder";
type Range = "24h" | "7d" | "all";
const RANGE_MULT: Record<Range, number> = { "24h": 0.16, "7d": 1, all: 4.4 };

interface Row {
  wallet: string;
  packs: number;
  binder: number;
  hit: { cardId: string; tier: TierId; value: number };
  you?: boolean;
}

function seedRows(range: Range): Row[] {
  const r = rng(hashStr(`lb-${range}`));
  const m = RANGE_MULT[range];
  return Array.from({ length: 40 }, () => {
    const tier = TIERS[Math.min(5, 2 + Math.floor(r() * 4))].id;
    let d = mockDraw(tier, r);
    for (let i = 0; i < 3 && d.rarity !== "legendary" && d.rarity !== "epic"; i++) d = mockDraw(tier, r);
    const packs = Math.round((20 + Math.pow(r(), 2.2) * 900) * m);
    return { wallet: walletOf(r), packs, binder: Math.round(packs * (18 + r() * 70)), hit: { cardId: d.card.id, tier, value: d.value * (0.6 + m * 0.4) } };
  });
}

const metric = (b: Board, x: Row) => (b === "hits" ? x.hit.value : b === "packs" ? x.packs : x.binder);
const fmt = (b: Board, v: number) => (b === "packs" ? num(v) : money(v));

function Avatar({ w, size = 40 }: { w: string; size?: number }) {
  const h = hashStr(w) % 360;
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: `conic-gradient(from ${h}deg, hsl(${h} 90% 60%), hsl(${(h + 120) % 360} 90% 55%), hsl(${(h + 240) % 360} 90% 60%), hsl(${h} 90% 60%))` }} />;
}

export default function Leaderboard() {
  const vault = useVault();
  const [board, setBoard] = useState<Board>("hits");
  const [range, setRange] = useState<Range>("7d");
  const [rows, setRows] = useState<Row[]>(() => seedRows("7d"));
  useEffect(() => setRows(seedRows(range)), [range]);

  // Live: someone keeps ripping.
  useEffect(() => {
    const id = setInterval(() => {
      setRows((rs) => {
        const k = Math.floor(Math.random() * rs.length);
        return rs.map((x, i) => (i === k ? { ...x, packs: x.packs + 1 + Math.floor(Math.random() * 4), binder: x.binder + Math.round(Math.random() * 400) } : x));
      });
    }, 2500);
    return () => clearInterval(id);
  }, []);

  const you: Row | null = useMemo(() => {
    if (vault.stats.opened === 0 && vault.binder.length === 0) return null;
    const best = vault.history.filter((h) => h.exit !== "sell").sort((a, b) => b.value - a.value)[0] ?? vault.binder[0];
    if (!best) return null;
    return { wallet: "You (demo)", packs: vault.stats.opened, binder: vault.binder.reduce((a, o) => a + o.value, 0), hit: { cardId: best.cardId, tier: best.tier, value: best.value }, you: true };
  }, [vault.stats.opened, vault.binder, vault.history]);

  const ranked = useMemo(() => [...rows, ...(you ? [you] : [])].sort((a, b) => metric(board, b) - metric(board, a)), [rows, you, board]);
  const top3 = ranked.slice(0, 3);
  const youRank = ranked.findIndex((x) => x.you) + 1;
  const label = board === "hits" ? "Biggest hit" : board === "packs" ? "Packs opened" : "Binder value";

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Leaderboard" icon={<Trophy className="h-3.5 w-3.5" />} title="Top of the vault" sub="Biggest single pulls, most packs ripped and the most valuable binders. Your demo vault ranks alongside.">
        <span className="flex items-center gap-2 self-start text-xs text-muted md:self-auto">
          <LiveDot /> Updating live <DemoTag />
        </span>
      </PageHead>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1" role="tablist">
          {(
            [
              ["hits", "Biggest hits"],
              ["packs", "Most packs"],
              ["binder", "Binder value"],
            ] as [Board, string][]
          ).map(([b, l]) => (
            <button key={b} role="tab" aria-selected={board === b} onClick={() => setBoard(b)} className={`seg flex-1 sm:flex-none ${board === b ? "seg-on" : ""}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1">
          {(["24h", "7d", "all"] as Range[]).map((r) => (
            <button key={r} onClick={() => setRange(r)} className={`seg flex-1 sm:flex-none ${range === r ? "seg-on" : ""}`} aria-pressed={range === r}>
              {r === "all" ? "All time" : r}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {top3.map((x, i) => {
          const c = CARD_BY_ID[x.hit.cardId];
          const Icon = i === 0 ? Crown : Medal;
          const col = ["#FFB800", "#C7CED9", "#E08A4F"][i];
          return (
            <motion.div key={`${x.wallet}-${board}`} layout className={`card relative overflow-hidden p-5 ${i === 0 ? "glow sm:order-2" : i === 1 ? "sm:order-1" : "sm:order-3"}`}>
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-30 blur-3xl" style={{ background: col }} />
              <div className="relative flex items-center gap-3">
                <Avatar w={x.wallet} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-mono text-sm font-bold">
                    <Icon className="h-4 w-4" style={{ color: col }} /> #{i + 1}
                  </p>
                  <p className={`truncate font-mono text-sm ${x.you ? "text-primary" : "text-muted"}`}>{x.wallet}</p>
                </div>
                <img src={cardUrl(c)} alt={c.name} className="h-16 w-12 rounded" />
              </div>
              <p className="relative mt-4 font-display text-3xl font-extrabold tabular-nums">{fmt(board, metric(board, x))}</p>
              <p className="relative text-xs text-muted">{label}</p>
            </motion.div>
          );
        })}
      </div>

      {you && (
        <div className="card mt-4 flex items-center justify-between gap-3 border-primary/40 bg-primary/[0.06] px-5 py-3 text-sm">
          <span>
            Your demo vault ranks <span className="font-mono font-bold text-primary">#{youRank}</span> by {label.toLowerCase()}.
          </span>
          <span className="font-mono font-bold">{fmt(board, metric(board, you))}</span>
        </div>
      )}

      <div className="card mt-4 overflow-hidden">
        <div className="hidden grid-cols-[3rem_1.2fr_1.4fr_6rem_7rem] gap-3 border-b border-white/[0.06] px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-muted md:grid">
          <span>#</span>
          <span>Collector</span>
          <span>Best pull</span>
          <span className="text-right">{board === "packs" ? "Binder" : "Packs"}</span>
          <span className="text-right">{label}</span>
        </div>
        <ul className="divide-y divide-white/[0.04]">
          <AnimatePresence initial={false}>
            {ranked.slice(3, 30).map((x, i) => {
              const c = CARD_BY_ID[x.hit.cardId];
              return (
                <motion.li
                  key={x.wallet}
                  layout
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-5 py-3 md:grid-cols-[3rem_1.2fr_1.4fr_6rem_7rem] ${x.you ? "bg-primary/[0.07]" : ""}`}
                >
                  <span className="font-mono text-sm text-muted">{i + 4}</span>
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar w={x.wallet} size={28} />
                    <span className={`truncate font-mono text-sm ${x.you ? "font-bold text-primary" : ""}`}>{x.wallet}</span>
                  </span>
                  <span className="hidden min-w-0 items-center gap-2 md:flex">
                    <img src={cardUrl(c)} alt="" className="h-9 w-6 rounded-sm" />
                    <span className="truncate text-sm font-semibold" style={{ color: RARITY_META[c.rarity].color }}>
                      {c.name}
                    </span>
                    <TierPill t={x.hit.tier} />
                  </span>
                  <span className="hidden text-right font-mono text-sm md:block">{board === "packs" ? money(x.binder) : num(x.packs)}</span>
                  <span className="text-right font-mono text-sm font-bold">{fmt(board, metric(board, x))}</span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
      <p className="mt-3 text-xs text-muted">Demo rankings shown before launch.</p>
    </div>
  );
}
