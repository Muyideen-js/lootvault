import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Copy, Gift, Layers, Repeat, Sparkles, Star, Target, Users } from "lucide-react";
import { CONFIG } from "../config";
import { CARDS, SETS } from "../data/cards";
import { LEVELS, QUESTS, type Quest } from "../data/content";
import { useVault } from "../lib/vault";
import { countdown, money } from "../lib/format";
import { hashStr } from "../lib/random";
import { useNow } from "../lib/useNow";
import { useToast } from "../components/Toast";
import { DemoTag, PageHead } from "../components/ui";

const SEASON_END = Date.now() + (12 * 24 + 5) * 3_600_000;

const STREAMS = [
  { icon: Layers, title: "Stake cards", body: "4% to 40% APY by rarity.", to: "/stake" },
  { icon: Gift, title: `Hold $${CONFIG.ticker}`, body: "40% of pack margin, weekly.", to: "/rewards" },
  { icon: Repeat, title: "Trade", body: "List cards above buyback.", to: "/trade" },
  { icon: Target, title: "Quests", body: "Credits and XP for milestones.", to: "#quests" },
];

export default function Earn() {
  const vault = useVault();
  const toast = useToast();
  const now = useNow(1000);
  const [copied, setCopied] = useState(false);

  const owned = new Set(vault.binder.map((o) => o.cardId));
  const setBest = Math.max(...SETS.map((s) => CARDS.filter((c) => c.set === s.id && owned.has(c.id)).length));
  const progress = (q: Quest) => {
    const v = q.stat === "passes" ? vault.passes : q.stat === "setBest" ? setBest : vault.stats[q.stat];
    return Math.min(q.goal, v);
  };
  const xp = QUESTS.filter((q) => vault.claimed.includes(q.id)).reduce((a, q) => a + q.xp, 0);
  const level = LEVELS.filter((l) => xp >= l).length;
  const cur = LEVELS[level - 1] ?? 0;
  const next = LEVELS[level] ?? cur;
  const pct = next > cur ? ((xp - cur) / (next - cur)) * 100 : 100;
  const claimable = QUESTS.filter((q) => progress(q) >= q.goal && !vault.claimed.includes(q.id)).length;

  const code = `VAULT-${(hashStr(vault.seed.client) % 1_000_000).toString(36).toUpperCase().padStart(4, "0")}`;
  const refLink = `${typeof window !== "undefined" ? window.location.origin : ""}/?ref=${code}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(refLink);
    } catch {
      /* clipboard blocked */
    }
    setCopied(true);
    toast("Copied!");
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Earn" icon={<Sparkles className="h-3.5 w-3.5" />} title="Every way the vault pays you" sub="Stake, hold, trade and complete quests. Quests pay demo credits now and season points at launch.">
        <div className="card flex items-center gap-3 self-start px-4 py-3 md:self-auto">
          <Star className="h-5 w-5 text-primary" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Season 1 ends in</p>
            <p className="font-mono text-lg font-bold tabular-nums">{countdown(SEASON_END - now)}</p>
          </div>
        </div>
      </PageHead>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STREAMS.map((s) => {
          const inner = (
            <>
              <s.icon className="h-5 w-5 text-primary" />
              <p className="mt-3 font-display font-extrabold">{s.title}</p>
              <p className="text-sm text-muted">{s.body}</p>
            </>
          );
          return s.to.startsWith("#") ? (
            <a key={s.title} href={s.to} className="card p-4 transition hover:border-primary/40">
              {inner}
            </a>
          ) : (
            <Link key={s.title} to={s.to} className="card p-4 transition hover:border-primary/40">
              {inner}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_340px]">
        <section id="quests" className="scroll-mt-24">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-extrabold">Season 1 quests</h2>
            <span className="chip">
              {claimable > 0 ? <span className="font-semibold text-primary">{claimable} ready to claim</span> : `${vault.claimed.length}/${QUESTS.length} done`}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {QUESTS.map((q) => {
              const p = progress(q);
              const done = p >= q.goal;
              const claimed = vault.claimed.includes(q.id);
              return (
                <motion.div key={q.id} layout className={`card p-4 ${done && !claimed ? "glow" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`font-semibold ${claimed ? "text-muted line-through" : ""}`}>{q.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        +{money(q.reward)} credits · {q.xp} XP
                      </p>
                    </div>
                    {claimed ? (
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-up/15 text-up">
                        <Check className="h-4 w-4" />
                      </span>
                    ) : done ? (
                      <button
                        onClick={() => {
                          vault.claimQuest(q.id, q.reward);
                          toast(`+${money(q.reward)} · ${q.xp} XP`);
                        }}
                        className="btn-primary shrink-0 !px-3 !py-1.5 text-xs"
                      >
                        Claim
                      </button>
                    ) : (
                      <Link to={q.to} className="btn-ghost shrink-0 !px-3 !py-1.5 text-xs">
                        Go
                      </Link>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                      <motion.div className={`h-full rounded-full ${done ? "bg-up" : "bg-primary"}`} initial={{ width: 0 }} animate={{ width: `${(p / q.goal) * 100}%` }} />
                    </div>
                    <span className="font-mono text-[11px] text-muted">
                      {p}/{q.goal}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-5">
          <div className="card relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-accent/30 blur-3xl" />
            <p className="relative text-xs uppercase tracking-wider text-muted">Collector level</p>
            <p className="relative mt-1 font-display text-5xl font-extrabold">
              {level}
              <span className="ml-2 text-base font-semibold text-muted">{xp} XP</span>
            </p>
            <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/5">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" animate={{ width: `${pct}%` }} />
            </div>
            <p className="relative mt-1.5 text-xs text-muted">{next > xp ? `${next - xp} XP to level ${level + 1}` : "Max level for Season 1"}</p>
            <p className="relative mt-3 flex items-center gap-2 text-xs text-muted">
              <DemoTag /> Levels set your season-points multiplier at launch.
            </p>
          </div>

          <div className="card p-5">
            <p className="flex items-center gap-2 font-display font-extrabold">
              <Users className="h-5 w-5 text-accent" /> Invite collectors
            </p>
            <p className="mt-1 text-sm text-muted">Friends who join with your link get 5% off their first ten packs. You earn season points on their rips.</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-bg/60 p-2">
              <code className="min-w-0 flex-1 truncate font-mono text-xs">{refLink}</code>
              <button onClick={copy} className="btn-primary !px-3 !py-1.5 text-xs" aria-label="Copy referral link">
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <p className="mt-2 font-mono text-[11px] text-muted">Your code: {code}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
