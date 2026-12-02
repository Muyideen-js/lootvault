"use client";

/**
 * The free pull's ending: the same decision a real pull asks for (keep the
 * card, or take the pool's buyback), played out with nothing signed, then
 * remembered in this browser as "your free pulls". The buyback figure is
 * the pool's real bid on that card, so the numbers are the ones a real
 * pull would show.
 */

import { useEffect, useState } from "react";

import { BAND, type RevealCard } from "@/components/slab";
import { lootvaultName } from "@/lib/display-art";
import { useHype } from "@/lib/elysium";

export interface DemoPull {
  card: RevealCard;
  cert: string;
  buybackSol: string;
  exit?: "keep" | "buyback";
  at: number;
}

const KEY = "lootvault.freePulls";

function load(): DemoPull[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as DemoPull[]) : [];
    // Pulls saved before cards were named after their art keep the old
    // metadata name; give them the name the card shows now.
    return list.map((p) =>
      p.card.image && /^devnet/i.test(p.card.name) ? { ...p, card: { ...p.card, name: lootvaultName(p.card.image, p.card.name) } } : p,
    );
  } catch {
    return [];
  }
}

function save(list: DemoPull[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* private window: the history just does not persist */
  }
}

/** This browser's free pulls, newest first. */
export function useFreePulls() {
  const [list, setList] = useState<DemoPull[]>([]);
  useEffect(() => setList(load()), []);
  const add = (p: DemoPull) =>
    setList((l) => {
      const next = [p, ...l].slice(0, 12);
      save(next);
      return next;
    });
  return { list, add };
}

export function DemoChoice({ pull, onDecide, onAgain }: { pull: DemoPull; onDecide: (exit: "keep" | "buyback") => void; onAgain: () => void }) {
  const hype = useHype();
  if (pull.exit)
    return (
      <div className="panel fade-in flex w-full max-w-[560px] flex-col items-center gap-3 px-6 py-5 text-center">
        <span className="label" style={{ color: "var(--accent)" }}>
          Free pull · settled
        </span>
        <p className="heading m-0 text-[16px] leading-[1.35]">
          {pull.exit === "keep" ? `Kept ${pull.card.name}. On a real pull it would be in your wallet now.` : `Bought back for ${hype(pull.buybackSol)}. On a real pull that HYPE would be yours.`}
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-3">
          <button onClick={onAgain} className="store-cta">
            Pull again free
          </button>
        </div>
      </div>
    );
  return (
    <div className="panel fade-in flex w-full max-w-[560px] flex-col gap-4 px-6 py-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="label">What happens to it?</span>
        <span className="label" style={{ color: BAND[pull.card.rarity] }}>
          {pull.card.rarity}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={() => onDecide("keep")} className="btn-solid px-4 py-3 text-left">
          {/* inner column: the button class sets its own display */}
          <span className="flex flex-col items-start gap-1.5">
            <span className="text-[12px] leading-none">Keep the card</span>
            <span className="figure text-[10.5px] normal-case tracking-normal opacity-70">Worth {hype(pull.card.priceSol)}</span>
          </span>
        </button>
        <button onClick={() => onDecide("buyback")} className="btn-ghost px-4 py-3 text-left">
          <span className="flex flex-col items-start gap-1.5">
            <span className="text-[12px] leading-none">Take the buyback</span>
            <span className="figure text-[10.5px] normal-case tracking-normal" style={{ color: "var(--accent)" }}>
              {hype(pull.buybackSol)}, instantly
            </span>
          </span>
        </button>
      </div>
      <p className="m-0 text-[11.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
        Free pull: nothing is signed and nothing moves. A real pull asks the same question.
      </p>
    </div>
  );
}

export function FreePullHistory({ list }: { list: DemoPull[] }) {
  const hype = useHype();
  if (list.length === 0) return null;
  return (
    <div className="w-full max-w-[560px]">
      <div className="flex items-baseline justify-between">
        <span className="label">Your free pulls</span>
        <span className="label">{list.length}</span>
      </div>
      <div className="scroll-quiet mt-3 flex gap-2 overflow-x-auto pb-1">
        {list.map((p) => (
          <div key={p.at} className="stagein flex w-[92px] shrink-0 flex-col gap-1" title={`${p.card.name} · ${p.exit === "buyback" ? `bought back ${hype(p.buybackSol)}` : "kept"}`}>
            <div className="relative overflow-hidden" style={{ aspectRatio: "3 / 4", border: `1px solid ${BAND[p.card.rarity]}`, background: "var(--surface)" }}>
              {p.card.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.card.image} alt="" className="h-full w-full object-contain" draggable={false} />
              )}
            </div>
            <span className="label truncate text-[9px]" style={{ color: BAND[p.card.rarity] }}>
              {p.card.rarity}
            </span>
            <span className="label truncate text-[9px]">{p.exit === "buyback" ? `+${hype(p.buybackSol)}` : "Kept"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
