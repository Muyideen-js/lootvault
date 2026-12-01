import type { ReactNode } from "react";
import { CARD_BY_ID, RARITY_META } from "../data/cards";
import type { TierId } from "../data/tiers";
import { money } from "../lib/format";
import { FoilCard } from "./CardArt";
import { TierPill } from "./ui";

/** A card in a grid: the foil card plus its name, grade, finish and value. */
export function CardTile({
  cardId,
  tier,
  grade,
  value,
  badge,
  onClick,
  footer,
}: {
  cardId: string;
  tier: TierId;
  grade: number;
  value: number;
  badge?: ReactNode;
  onClick?: () => void;
  footer?: ReactNode;
}) {
  const card = CARD_BY_ID[cardId];
  const m = RARITY_META[card.rarity];
  const body = (
    <>
      <div className="relative">
        <FoilCard cardId={cardId} tier={tier} width="100%" />
        {badge && <div className="absolute left-2 top-2">{badge}</div>}
      </div>
      <div className="mt-3 space-y-1 text-left">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold">{card.name}</p>
          <span className="shrink-0 font-mono text-[11px] text-muted">VG {grade}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: m.color }}>
            {m.label}
          </span>
          <TierPill t={tier} />
        </div>
        <p className="font-mono text-sm font-bold">{money(value)}</p>
      </div>
    </>
  );
  return (
    <div className="card p-3 transition hover:border-primary/30">
      {onClick ? (
        <button onClick={onClick} className="block w-full" aria-label={`Open ${card.name}`}>
          {body}
        </button>
      ) : (
        body
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}
