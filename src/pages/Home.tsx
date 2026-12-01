import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Coins, Gift, Layers, Repeat, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { CONFIG } from "../config";
import { RARITY_META } from "../data/cards";
import { STEPS } from "../data/content";
import { TIERS, evOf, oneIn } from "../data/tiers";
import { useLive } from "../lib/live";
import { money, num, usd } from "../lib/format";
import { CABlock } from "../components/CABlock";
import { FoilCard } from "../components/CardArt";
import { PackArt } from "../components/PackArt";
import { LiveTicker, PullFeed } from "../components/Feed";
import { TokenomicsSection } from "../components/TokenomicsSection";
import { Faq } from "../components/Faq";
import { DemoTag, LiveDot, Reveal, SectionHead, TierPill, useCountUp } from "../components/ui";

function HeroStat({ label, value, fmt }: { label: string; value: number; fmt: (n: number) => string }) {
  const v = useCountUp(value);
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-surface/70 px-4 py-3 backdrop-blur">
      <p className="font-display text-xl font-extrabold tabular-nums sm:text-2xl">{fmt(v)}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}

function HeroArt() {
  return (
    <div className="relative mx-auto h-[380px] w-full max-w-[460px] sm:h-[460px]">
      <div className="absolute inset-0 rounded-full bg-accent/25 blur-[90px]" />
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[70px]" />
      <motion.div className="absolute left-[2%] top-[14%] w-[34%]" initial={{ opacity: 0, x: -30, rotate: -18 }} animate={{ opacity: 1, x: 0, rotate: -14 }} transition={{ duration: 0.6 }}>
        <PackArt tier="diamond" drift className="float w-full" style={{ animationDelay: "-2s" }} />
      </motion.div>
      <motion.div className="absolute right-[2%] top-[8%] w-[38%]" initial={{ opacity: 0, x: 30, rotate: 18 }} animate={{ opacity: 1, x: 0, rotate: 12 }} transition={{ delay: 0.05, duration: 0.6 }}>
        <div className="float" style={{ animationDelay: "-4s" }}>
          <FoilCard cardId="pearl-leviathan" tier="platinum" width="100%" drift />
        </div>
      </motion.div>
      <motion.div className="absolute inset-x-0 top-[18%] mx-auto w-[46%]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}>
        <div className="float">
          <FoilCard cardId="zenith-sovereign" tier="mythic" width="100%" drift />
        </div>
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-[4%] mx-auto flex w-max max-w-[92%] items-center gap-2 whitespace-nowrap rounded-full border border-primary/40 bg-bg/90 px-4 py-2 text-xs font-semibold shadow-xl backdrop-blur"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Sparkles className="h-4 w-4 text-primary" /> Legendary · VG 10 · Mythic foil
      </motion.div>
    </div>
  );
}

const WAYS = [
  { icon: ShieldCheck, title: "Provably fair", body: "Committed seeds, HMAC draws, a verifier that recomputes any pull in your browser.", to: "/fair", cta: "Verify a pull" },
  { icon: Layers, title: "Stake cards", body: "Put cards to work: 4% to 40% APY by rarity, lock boosts up to 1.6×.", to: "/stake", cta: "See APYs" },
  { icon: Repeat, title: "Trade", body: "List any card, buy from other collectors, or take the instant buyback.", to: "/trade", cta: "Open market" },
  { icon: Gift, title: "Holder rewards", body: `40% of pack margin streams to $${CONFIG.ticker} holders every week.`, to: "/rewards", cta: "Run the numbers" },
  { icon: Trophy, title: "Quests & leaderboard", body: "Earn credits for milestones and climb the biggest-hit board.", to: "/earn", cta: "Start quests" },
  { icon: BadgeCheck, title: "Vault Pass", body: "Genesis mint: +10% staking yield, a free monthly pack, early set access.", to: "/mint", cta: "Preview the mint" },
];

// Live pieces are their own components so a feed tick re-renders them, not the page.
function HeroStats() {
  const { stats } = useLive();
  return (
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <HeroStat label="Packs opened" value={stats.opened} fmt={num} />
      <HeroStat label="Value in vault" value={stats.vaultValue} fmt={(n) => usd(n, 2)} />
      <HeroStat label="Bought back" value={stats.boughtBack} fmt={(n) => usd(n, 1)} />
      <HeroStat label="Collectors" value={stats.collectors} fmt={num} />
    </div>
  );
}

function HitWall() {
  const { hits } = useLive();
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="font-display font-extrabold">Hit wall</p>
        <span className="chip">
          <Coins className="h-3 w-3 text-primary" /> Epic &amp; Legendary
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {hits.slice(0, 8).map((h) => (
          <motion.div key={h.id} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-center">
            <FoilCard cardId={h.card.id} tier={h.tier} width="100%" />
            <p className="mt-2 truncate text-xs font-semibold" style={{ color: RARITY_META[h.rarity].color }}>
              {h.card.name}
            </p>
            <div className="mt-1 flex items-center justify-center gap-1.5">
              <TierPill t={h.tier} />
              <span className="font-mono text-[11px] font-bold">{money(h.value)}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_70%)]" />
        <div className="container-x relative grid items-center gap-10 pb-14 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-16">
          <div className="text-center lg:text-left">
            <span className="eyebrow">
              <LiveDot color="bg-primary" /> Graded foil packs on {CONFIG.chain}
            </span>
            <h1 className="mt-6 font-display text-[44px] font-extrabold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Rip foil.
              <br />
              Keep the hit, or <span className="text-gradient">take the buyback.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base text-muted sm:text-lg lg:mx-0">
              Six pack tiers from $10 to $1,000. Every pull is a graded card with a vault value: keep it, sell it back instantly for {Math.round(CONFIG.buybackRate * 100)}%, or stake it for yield. ${CONFIG.ticker} holders share the pack margin.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/open" className="btn-primary !px-6 !py-3.5 text-base">
                Open a demo pack <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/packs" className="btn-ghost !px-6 !py-3.5 text-base">
                See every odds table
              </Link>
            </div>
            <div className="mt-6 flex justify-center lg:justify-start [&>div]:justify-center lg:[&>div]:justify-start">
              <CABlock variant="inline" />
            </div>
            <HeroStats />
            <p className="mt-2 flex items-center justify-center gap-2 text-[11px] text-muted lg:justify-start">
              <DemoTag /> Platform stats are demo data until launch.
            </p>
          </div>
          <HeroArt />
        </div>
      </section>

      <LiveTicker />

      {/* Tiers */}
      <section className="container-x py-24">
        <SectionHead
          eyebrow="Six tiers"
          title={
            <>
              From a $10 rip to a <span className="text-gradient">$1,000 chase</span>
            </>
          }
          sub="Higher tiers carry bigger value bands and better Legendary odds. Every table is public before you buy."
          action={
            <Link to="/packs" className="btn-ghost shrink-0">
              Compare odds <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {TIERS.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.05}>
              <Link to={`/open?tier=${t.id}`} className="card group block p-4 text-center transition hover:-translate-y-1 hover:border-primary/40">
                <PackArt tier={t.id} className="mx-auto w-[78%] transition duration-300 group-hover:rotate-[-3deg] group-hover:scale-105" />
                <p className="mt-3 font-display text-lg font-extrabold">{t.name}</p>
                <p className="font-mono text-sm font-bold text-primary">${t.price.toLocaleString("en-US")}</p>
                <p className="mt-1 text-[11px] text-muted">Legendary {oneIn(t.odds.legendary)}</p>
                <p className="text-[11px] text-muted">EV {Math.round((evOf(t) / t.price) * 100)}% of price</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-white/[0.06] bg-surface/30 py-24">
        <div className="container-x">
          <SectionHead eyebrow="How a pull works" title="Four steps. The last one is yours." center />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.07}>
                <div className="card relative h-full overflow-hidden p-6">
                  <span className="absolute -right-2 -top-6 font-display text-[110px] font-extrabold leading-none text-white/[0.04]">{i + 1}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-display text-lg font-extrabold text-bg">{i + 1}</span>
                  <p className="mt-5 font-display text-xl font-extrabold">{s.title}</p>
                  <p className="mt-2 text-sm text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-6">
            <div className="card grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
              {[
                { t: "Keep", d: "Into your binder. Trade it, stake it or hold it.", c: "#3DDC97" },
                { t: `Sell back · ${Math.round(CONFIG.buybackRate * 100)}%`, d: "Instant credit for the card's vault value.", c: "#FFB800" },
                { t: "Stake", d: "Kept and put to work in one tap.", c: "#B14CFF" },
              ].map((x) => (
                <div key={x.t} className="flex items-start gap-3">
                  <span className="mt-1 h-3 w-3 shrink-0 rotate-45 rounded-sm" style={{ background: x.c }} />
                  <div>
                    <p className="font-display font-extrabold">{x.t}</p>
                    <p className="text-sm text-muted">{x.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Live + hits */}
      <section className="container-x py-24">
        <SectionHead eyebrow="Right now" title="Pulls landing live" sub="Every rip across the vault, as it settles. Epic and Legendary hits pin to the wall." />
        <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
          <PullFeed limit={8} />
          <HitWall />
        </div>
      </section>

      {/* Ways to play */}
      <section className="container-x pb-8">
        <SectionHead eyebrow="Beyond the rip" title="One vault, six ways to play" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WAYS.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.05}>
              <Link to={w.to} className="card group flex h-full flex-col p-6 transition hover:border-primary/40">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent">
                  <w.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-xl font-extrabold">{w.title}</p>
                <p className="mt-1.5 flex-1 text-sm text-muted">{w.body}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {w.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <TokenomicsSection />
      <Faq />

      <section className="container-x">
        <div className="card relative overflow-hidden px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
          <h2 className="relative font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{CONFIG.DEMO_MODE ? "Your first rip is on the house." : "Your next hit is one rip away."}</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-muted">
            {CONFIG.DEMO_MODE ? "You start with demo credits. Open a pack, keep a card, sell one back. No wallet needed." : "Pick a tier, rip a pack, keep the hit or take the buyback."}
          </p>
          <Link to="/open" className="btn-primary relative mt-8 !px-7 !py-3.5 text-base">
            Open a demo pack <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
