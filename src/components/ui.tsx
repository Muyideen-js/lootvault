import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "../config";
import { RARITY_META, type Rarity } from "../data/cards";
import { TIER_BY_ID, type TierId } from "../data/tiers";

/** The mark: a vault dial on a gold tile. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="lm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD54A" />
          <stop offset="1" stopColor="#FF9A00" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#lm-g)" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="#0B0712" strokeWidth="5" />
      <circle cx="32" cy="32" r="5" fill="#0B0712" />
      <path d="M32 15v8M32 41v8M15 32h8M41 32h8" stroke="#0B0712" strokeWidth="5" strokeLinecap="round" />
      <circle cx="52" cy="12" r="4" fill="#B14CFF" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-xl font-extrabold tracking-tight">
        LOOT<span className="text-primary">VAULT</span>
      </span>
    </span>
  );
}

export function LiveDot({ color = "bg-up" }: { color?: string }) {
  return <span className={`pulse-dot inline-block h-2 w-2 shrink-0 rounded-full ${color}`} />;
}

export function SectionHead({ eyebrow, title, sub, center, action }: { eyebrow?: string; title: ReactNode; sub?: string; center?: boolean; action?: ReactNode }) {
  return (
    <div className={`mb-10 flex flex-col gap-4 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className="max-w-2xl">
        {eyebrow && <span className="eyebrow mb-4">{eyebrow}</span>}
        <h2 className="h-section">{title}</h2>
        {sub && <p className="mt-3 text-base text-muted sm:text-lg">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHead({ eyebrow, icon, title, sub, children }: { eyebrow: string; icon?: ReactNode; title: ReactNode; sub: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <span className="eyebrow">
          {icon}
          {eyebrow}
        </span>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-muted sm:text-lg">{sub}</p>
      </div>
      {children}
    </div>
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Animates toward `target`, starting from the previous value on updates. */
export function useCountUp(target: number, ms = 1400) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const startVal = from.current;
    const dur = startVal === 0 ? ms : 600;
    let start = -1;
    let raf = 0;
    const step = (t: number) => {
      if (start < 0) start = t;
      const p = Math.min(1, Math.max(0, (t - start) / dur));
      const cur = startVal + (target - startVal) * (1 - Math.pow(1 - p, 3));
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export function RarityPill({ r, className = "" }: { r: Rarity; className?: string }) {
  const m = RARITY_META[r];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${className}`}
      style={{ color: m.color, background: `${m.color}1f`, boxShadow: `inset 0 0 0 1px ${m.color}40` }}
    >
      <span className="h-1.5 w-1.5 rotate-45 rounded-[1px]" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}

export function TierPill({ t, className = "" }: { t: TierId; className?: string }) {
  const tier = TIER_BY_ID[t];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}
      style={{ background: `linear-gradient(100deg, ${tier.a}, ${tier.b})`, color: tier.ink }}
    >
      {tier.name}
    </span>
  );
}

export function Stat({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className={`mt-1.5 font-display text-2xl font-extrabold tabular-nums sm:text-3xl ${accent ? "text-primary" : ""}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function DemoTag({ className = "" }: { className?: string }) {
  if (!CONFIG.DEMO_MODE) return null;
  return <span className={`rounded-md border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-accent ${className}`}>Demo</span>;
}
