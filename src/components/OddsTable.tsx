import { RARITIES, RARITY_META } from "../data/cards";
import { BANDS, evOf, formatOdds, oneIn, type Tier } from "../data/tiers";
import { money } from "../lib/format";

const band = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return `$${(r % 1 === 0 ? r : r.toFixed(2)).toLocaleString("en-US")}`;
};

/** A tier's published odds and value bands, highest rarity first. */
export function OddsTable({ tier, compact = false }: { tier: Tier; compact?: boolean }) {
  const rows = [...RARITIES].reverse();
  const ev = evOf(tier);
  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left font-mono text-[10px] uppercase tracking-wider text-muted">
            <th className="pb-2 font-medium">Rarity</th>
            <th className="pb-2 text-right font-medium">Odds</th>
            {!compact && <th className="hidden pb-2 text-right font-medium sm:table-cell">Chance</th>}
            <th className="pb-2 text-right font-medium">Value band</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {rows.map((r) => {
            const m = RARITY_META[r];
            const [lo, hi] = BANDS[r];
            return (
              <tr key={r}>
                <td className="py-2">
                  <span className="flex items-center gap-2 font-semibold" style={{ color: m.color }}>
                    <span className="h-2 w-2 rotate-45 rounded-[1px]" style={{ background: m.color }} />
                    {m.label}
                  </span>
                </td>
                <td className="py-2 text-right font-mono tabular-nums">{formatOdds(tier.odds[r])}</td>
                {!compact && <td className="hidden py-2 text-right font-mono text-xs text-muted sm:table-cell">{oneIn(tier.odds[r])}</td>}
                <td className="py-2 text-right font-mono text-xs tabular-nums">
                  {band(tier.price * lo)}–{band(tier.price * hi)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs">
        <span className="text-muted">Expected vault value per pack</span>
        <span className="font-mono font-bold text-primary">
          {money(ev)} <span className="text-muted">({Math.round((ev / tier.price) * 100)}%)</span>
        </span>
      </div>
    </div>
  );
}
