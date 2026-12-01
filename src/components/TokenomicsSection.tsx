import { memo } from "react";
import { motion } from "framer-motion";
import { Building2, Flame, Gift, Layers, Package, Tag, Vote, Zap, type LucideIcon } from "lucide-react";
import { CONFIG } from "../config";
import { UTILITY } from "../data/content";
import { CABlock } from "./CABlock";
import { Reveal, SectionHead } from "./ui";

const PALETTE = ["#FFB800", "#B14CFF", "#FF7AD9", "#4EA8FF", "#3DDC97"];
const ICONS: Record<string, LucideIcon> = { gift: Gift, tag: Tag, zap: Zap, vote: Vote };
const SPLIT_ICONS = [Gift, Layers, Flame, Building2];

function Donut() {
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const segs = CONFIG.allocation.map((a, i) => {
    const len = (a.pct / 100) * c;
    const seg = { ...a, len, offset, color: PALETTE[i % PALETTE.length] };
    offset += len;
    return seg;
  });
  return (
    <div className="card flex h-full flex-col p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Allocation</p>
      <div className="relative mx-auto my-6 h-48 w-48">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
          <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="20" />
          {segs.map((s) => (
            <motion.circle
              key={s.label}
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="20"
              strokeDashoffset={-s.offset}
              style={{ filter: "drop-shadow(0 0 8px rgb(255 184 0 / 0.5))" }}
              initial={{ strokeDasharray: `0 ${c}` }}
              whileInView={{ strokeDasharray: `${Math.max(0, s.len - (segs.length > 1 ? 3 : 0))} ${c}` }}
              viewport={{ once: true }}
              transition={{ duration: 1.3, ease: "easeOut" }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-3xl font-extrabold">{CONFIG.allocation[0]?.pct}%</p>
            <p className="text-xs text-muted">{CONFIG.allocation.length === 1 ? "to the public" : CONFIG.allocation[0]?.label}</p>
          </div>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {segs.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} /> {s.label}
            </span>
            <span className="font-semibold tabular-nums">{s.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TokenInfo() {
  const rows = [
    ["Name", CONFIG.brandName],
    ["Ticker", `$${CONFIG.ticker}`],
    ["Chain", CONFIG.chain],
    ["Total supply", CONFIG.totalSupply.toLocaleString("en-US")],
    ["Launch", CONFIG.launchType],
    ["Team allocation", CONFIG.teamAllocation],
    ["Buy / sell tax", CONFIG.buySellTax],
  ];
  return (
    <div className="card relative h-full overflow-hidden p-6">
      <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" />
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Token</p>
      <p className="mt-2 font-display text-4xl font-extrabold text-primary">${CONFIG.ticker}</p>
      <dl className="mt-6 divide-y divide-white/[0.06] text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Connector() {
  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 80 24" className="h-6 w-20 rotate-90 lg:rotate-0" aria-hidden>
        <line x1="2" y1="12" x2="70" y2="12" stroke="rgb(var(--c-primary))" strokeWidth="2" className="flow-line" />
        <path d="M68 6l8 6-8 6" fill="none" stroke="rgb(var(--c-primary))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle r="3.5" fill="rgb(var(--c-accent))">
          <animateMotion dur="1.4s" repeatCount="indefinite" path="M2 12 H70" />
        </circle>
      </svg>
    </div>
  );
}

function FeeFlow() {
  return (
    <div className="card p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Fee flow · every pack opened</p>
        <span className="chip">Placeholder parameters</span>
      </div>
      <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1.3fr]">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <Package className="h-5 w-5 text-primary" />
          <p className="mt-2 font-display text-lg font-extrabold">Pack price</p>
          <p className="mt-1 text-xs text-muted">Most of it backs the card you pull (its vault value). The rest is the pack margin.</p>
        </div>
        <Connector />
        <div className="glow rounded-2xl bg-primary/10 p-4 text-center">
          <Layers className="mx-auto h-6 w-6 text-primary" />
          <p className="mt-1 font-display text-lg font-extrabold">Pack margin</p>
          <p className="text-xs text-muted">split on every pull</p>
        </div>
        <Connector />
        <div className="space-y-2.5">
          {CONFIG.feeSplit.map((f, i) => {
            const Icon = SPLIT_ICONS[i % SPLIT_ICONS.length];
            return (
              <div key={f.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 font-semibold">
                    <Icon className="h-4 w-4 shrink-0" style={{ color: PALETTE[i % PALETTE.length] }} /> {f.label}
                  </span>
                  <span className="font-display font-extrabold tabular-nums">{f.pct}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: PALETTE[i % PALETTE.length] }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${f.pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.2 + i * 0.15 }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const TokenomicsSection = memo(function TokenomicsSection() {
  return (
    <section id="tokenomics" className="container-x scroll-mt-24 py-24">
      <SectionHead
        eyebrow="Tokenomics"
        title={
          <>
            Every pack feeds <span className="text-gradient">${CONFIG.ticker}</span>
          </>
        }
        sub="Fair launch, no team allocation, and a pack margin that flows back to holders, stakers and the burn."
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <Reveal>
          <TokenInfo />
        </Reveal>
        <Reveal delay={0.08}>
          <Donut />
        </Reveal>
      </div>
      <Reveal className="mt-5">
        <FeeFlow />
      </Reveal>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {UTILITY.map((u, i) => {
          const Icon = ICONS[u.icon] ?? Zap;
          return (
            <Reveal key={u.title} delay={i * 0.06}>
              <div className="card h-full p-5 transition hover:border-primary/30">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-lg font-extrabold">{u.title}</p>
                <p className="mt-1.5 text-sm text-muted">{u.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
      <Reveal className="mt-5">
        <CABlock variant="card" />
      </Reveal>
    </section>
  );
});
