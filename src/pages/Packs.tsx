import { useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Package, Search } from "lucide-react";
import { CARDS, RARITIES, RARITY_META, SETS, type Rarity } from "../data/cards";
import { TIERS, evOf, oneIn } from "../data/tiers";
import { CONFIG } from "../config";
import { OddsTable } from "../components/OddsTable";
import { PackArt } from "../components/PackArt";
import { cardUrl } from "../components/CardArt";
import { PageHead, Reveal } from "../components/ui";

function EvChart() {
  const data = TIERS.map((t) => ({ name: t.name, ev: Math.round((evOf(t) / t.price) * 1000) / 10, leg: t.odds.legendary, color: t.a }));
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-display text-lg font-extrabold">Expected value by tier</p>
          <p className="text-sm text-muted">Average vault value of one pull as a share of the pack price.</p>
        </div>
        <span className="chip">Design placeholders</span>
      </div>
      <div className="mt-5 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[60, 100]} tickFormatter={(v: number) => `${v}%`} tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: number) => [`${v}%`, "EV of price"]}
            />
            <Bar dataKey="ev" radius={[8, 8, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function Packs() {
  const [rarity, setRarity] = useState<Rarity | "all">("all");
  const [q, setQ] = useState("");
  const shown = CARDS.filter((c) => (rarity === "all" || c.rarity === rarity) && c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="container-x pt-10">
      <PageHead
        eyebrow="Packs"
        icon={<Package className="h-3.5 w-3.5" />}
        title="Every tier, every odd"
        sub={`Each pack holds one graded foil card. Odds and value bands are published per tier; the card's vault value is what the ${Math.round(CONFIG.buybackRate * 100)}% instant buyback pays from.`}
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {TIERS.map((t, i) => (
          <Reveal key={t.id} delay={(i % 3) * 0.06}>
            <div className="card relative h-full overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-30 blur-3xl" style={{ background: t.a }} />
              <div className="relative flex gap-4">
                <PackArt tier={t.id} className="w-24 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-2xl font-extrabold">{t.name}</p>
                  <p className="font-mono text-lg font-bold text-primary">${t.price.toLocaleString("en-US")}</p>
                  <p className="mt-1 text-sm text-muted">{t.blurb}</p>
                  <p className="mt-2 text-xs font-semibold" style={{ color: RARITY_META.legendary.color }}>
                    Legendary {oneIn(t.odds.legendary)}
                  </p>
                </div>
              </div>
              <div className="relative mt-5">
                <OddsTable tier={t} />
              </div>
              <Link to={`/open?tier=${t.id}`} className="btn-primary relative mt-4 w-full">
                Open {t.name} · ${t.price.toLocaleString("en-US")}
              </Link>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-8">
        <EvChart />
      </div>

      {/* What's inside */}
      <section className="mt-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold">What's inside</h2>
            <p className="mt-1 text-muted">
              60 original cards across {SETS.length} sets. Any card can drop from any tier; the tier sets its foil finish and value.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search cards" className="input !pl-9 sm:w-52" aria-label="Search cards" />
            </label>
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02] p-1">
              {(["all", ...RARITIES] as const).map((r) => (
                <button key={r} onClick={() => setRarity(r)} className={`seg shrink-0 capitalize ${rarity === r ? "seg-on" : ""}`}>
                  {r === "all" ? "All" : RARITY_META[r].label}
                </button>
              ))}
            </div>
          </div>
        </div>
        {SETS.map((s) => {
          const cards = shown.filter((c) => c.set === s.id);
          if (!cards.length) return null;
          return (
            <div key={s.id} className="mt-8">
              <p className="flex flex-wrap items-baseline gap-x-3 font-display text-xl font-extrabold">
                {s.name} <span className="font-mono text-xs font-normal text-muted">{s.id} · {s.blurb}</span>
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-10">
                {cards.map((c) => (
                  <div key={c.id} className="text-center" title={`${c.name} · ${RARITY_META[c.rarity].label}`}>
                    <img src={cardUrl(c)} alt={c.name} loading="lazy" className="w-full rounded-lg transition hover:-translate-y-1" />
                    <p className="mt-1 truncate text-[11px] font-semibold" style={{ color: RARITY_META[c.rarity].color }}>
                      {c.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
