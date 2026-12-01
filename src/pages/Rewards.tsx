import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, Gift, Info } from "lucide-react";
import { CONFIG } from "../config";
import { countdown, money, num } from "../lib/format";
import { useNow } from "../lib/useNow";
import { CABlock } from "../components/CABlock";
import { PageHead } from "../components/ui";

const HOLDER_SHARE = (CONFIG.feeSplit.find((f) => f.label.toLowerCase().includes("holder"))?.pct ?? 40) / 100;

const TIERS = [
  { name: "Holder", min: 100_000, weight: 1, discount: 2, boost: 1, color: "#A9B1C2" },
  { name: "Collector", min: 1_000_000, weight: 1.2, discount: 5, boost: 1.1, color: "#4EA8FF" },
  { name: "Curator", min: 5_000_000, weight: 1.35, discount: 8, boost: 1.25, color: "#B14CFF" },
  { name: "Vault Keeper", min: 10_000_000, weight: 1.5, discount: 12, boost: 1.5, color: "#FFB800" },
];
const tierFor = (held: number) => [...TIERS].reverse().find((t) => held >= t.min) ?? null;

// Log slider: 0..100 => 10K..50M
const toHeld = (s: number) => Math.round(10_000 * Math.pow(5000, s / 100));
const fromHeld = (h: number) => (Math.log(h / 10_000) / Math.log(5000)) * 100;

function nextSnapshot(now: number) {
  const d = new Date(now);
  const day = d.getUTCDay();
  const add = (7 - day) % 7 || 7; // next Sunday 00:00 UTC
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + add);
}

function Slider({ label, value, display, min, max, step, onChange }: { label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="mb-1.5 flex justify-between gap-3 text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-mono font-bold">{display}</span>
      </p>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="range w-full bg-white/10" aria-label={label} />
    </div>
  );
}

export default function Rewards() {
  const now = useNow(1000);
  const [s, setS] = useState(fromHeld(2_000_000));
  const [volume, setVolume] = useState(500_000);
  const [margin, setMargin] = useState(12);
  const [eligible, setEligible] = useState(60);
  const held = toHeld(s);
  const tier = tierFor(held);
  const weight = tier?.weight ?? 0;
  const pool = volume * (margin / 100) * HOLDER_SHARE;
  const eligibleSupply = CONFIG.totalSupply * (eligible / 100);
  const weekly = tier ? (pool * held * weight) / (eligibleSupply * 1.15) : 0;
  const chart = Array.from({ length: 12 }, (_, i) => ({ w: `W${i + 1}`, total: Math.round(weekly * (i + 1) * 100) / 100 }));

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Holder rewards" icon={<Gift className="h-3.5 w-3.5" />} title={<>Hold ${CONFIG.ticker}, share every pack</>} sub={`${HOLDER_SHARE * 100}% of the pack margin on every pull goes to $${CONFIG.ticker} holders, paid weekly by snapshot. Bigger tiers earn more weight, pack discounts and a staking boost.`} />

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="card p-5">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
            <CalendarClock className="h-4 w-4" /> Next snapshot
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums">{countdown(nextSnapshot(now) - now)}</p>
          <p className="text-xs text-muted">Sundays 00:00 UTC</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-muted">This week's pool</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold">Tracks at launch</p>
          <p className="text-xs text-muted">Filled from real pack margin only</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-muted">Your claims</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold">—</p>
          <p className="text-xs text-muted">Distributions start after launch</p>
        </div>
      </div>

      {/* Tiers */}
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-left font-mono text-[11px] uppercase tracking-wider text-muted">
              <th className="px-5 py-3 font-medium">Tier</th>
              <th className="px-5 py-3 font-medium">Hold</th>
              <th className="px-5 py-3 text-right font-medium">Reward weight</th>
              <th className="px-5 py-3 text-right font-medium">Pack discount</th>
              <th className="px-5 py-3 text-right font-medium">Stake boost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {TIERS.map((t) => (
              <tr key={t.name} className={tier?.name === t.name ? "bg-primary/[0.06]" : ""}>
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="h-2.5 w-2.5 rotate-45 rounded-[2px]" style={{ background: t.color }} /> {t.name}
                    {tier?.name === t.name && <span className="chip !py-0 !text-[10px] !text-primary">You</span>}
                  </span>
                </td>
                <td className="px-5 py-3 font-mono">≥ {num(t.min)}</td>
                <td className="px-5 py-3 text-right font-mono">{t.weight}×</td>
                <td className="px-5 py-3 text-right font-mono">{t.discount}%</td>
                <td className="px-5 py-3 text-right font-mono">{t.boost}×</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Calculator */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="card space-y-5 p-5 sm:p-6">
          <div>
            <p className="font-display text-xl font-extrabold">Rewards calculator</p>
            <p className="mt-1 flex items-start gap-2 text-sm text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> Every input below is your own assumption, not a forecast. Nothing here is live data.
            </p>
          </div>
          <Slider label={`$${CONFIG.ticker} you hold`} value={s} display={num(held)} min={0} max={100} step={0.5} onChange={setS} />
          <Slider label="Weekly pack volume (assumed)" value={volume} display={money(volume)} min={50_000} max={5_000_000} step={50_000} onChange={setVolume} />
          <Slider label="Average pack margin (assumed)" value={margin} display={`${margin}%`} min={5} max={20} step={1} onChange={setMargin} />
          <Slider label="Supply held by eligible holders (assumed)" value={eligible} display={`${eligible}%`} min={20} max={100} step={5} onChange={setEligible} />
        </div>
        <div className="card p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-muted">Your tier</p>
              <p className="mt-1 font-display text-xl font-extrabold" style={{ color: tier?.color }}>
                {tier?.name ?? "Below Holder"}
              </p>
              <p className="text-[11px] text-muted">{tier ? `${tier.weight}× weight · ${tier.discount}% off packs` : `Hold ${num(TIERS[0].min)} to qualify`}</p>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <p className="text-xs text-muted">Holder pool / week</p>
              <p className="mt-1 font-mono text-xl font-bold">{money(pool)}</p>
              <p className="text-[11px] text-muted">
                {money(volume)} × {margin}% × {HOLDER_SHARE * 100}%
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-primary/30 bg-primary/10 p-3">
              <p className="text-xs text-muted">Your estimated weekly share</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-primary">{money(weekly)}</p>
              <p className="text-[11px] text-muted">≈ {money(weekly * 52)} a year if every assumption held</p>
            </div>
          </div>
          <div className="mt-5 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} margin={{ top: 4, right: 4, left: -6, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="w" tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v: number) => `$${v >= 1000 ? `${Math.round(v / 1000)}K` : Math.round(v)}`} tick={{ fill: CONFIG.colors.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
                  formatter={(v: number) => [money(v), "Cumulative"]}
                />
                <Bar dataKey="total" fill="#FFB800" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted">Cumulative over 12 weeks, illustrative</p>
        </div>
      </div>

      <div className="mt-5">
        <CABlock variant="card" />
      </div>
    </div>
  );
}
