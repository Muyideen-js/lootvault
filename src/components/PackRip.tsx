/**
 * The rip, and the grading label being printed.
 *
 * Ported from the source storefront's pack rip (MIT, see LICENSE): the
 * pack floats until you pull, rattles while the draw is in flight, then the
 * label prints one line at a time (rarity, grade, card, value) before the
 * card itself lands. A stage machine over timers, not CSS animation state,
 * so what is on screen never depends on an animation having run.
 */
import { useEffect, useMemo, useState } from "react";
import { RARITY_META } from "../data/cards";
import type { TierId } from "../data/tiers";
import { GRADE_LABEL, type Draw } from "../lib/gacha";
import { money } from "../lib/format";
import { FoilCard } from "./CardArt";
import { PackArt } from "./PackArt";

export function PackRip({
  tier,
  ripping,
  draw,
  fast,
  instant,
  onDone,
}: {
  tier: TierId;
  ripping: boolean;
  draw: Draw | null;
  fast?: boolean;
  /** Skip straight to the card (an unsettled pull offered back after a reload). */
  instant?: boolean;
  onDone: () => void;
}) {
  const PRINT_MS = fast ? 260 : 850;
  const HOLD_MS = fast ? 300 : 1100;

  const rungs = useMemo(() => {
    if (!draw) return [];
    const m = RARITY_META[draw.rarity];
    return [
      ["Rarity", m.label, m.color],
      ["Grade", `VG ${draw.grade} · ${GRADE_LABEL[draw.grade]}`, "#F4EEFF"],
      ["Card", draw.card.name, "#F4EEFF"],
      ["Vault value", money(draw.value), "#FFB800"],
    ] as [string, string, string][];
  }, [draw]);

  // -1 while the pack is still shut; then one step per line; then the card.
  const [step, setStep] = useState(instant ? 99 : -1);
  useEffect(() => {
    if (!ripping) setStep(-1);
  }, [ripping]);

  useEffect(() => {
    if (!ripping || !draw || step >= rungs.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? (fast ? 150 : 600) : PRINT_MS);
    return () => clearTimeout(t);
  }, [ripping, draw, step, rungs.length, PRINT_MS, fast]);

  useEffect(() => {
    if (!ripping || !draw || step < rungs.length) return;
    const t = setTimeout(onDone, HOLD_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ripping, draw, step, rungs.length]);

  const sealed = draw && step >= rungs.length;
  const color = draw ? RARITY_META[draw.rarity].color : "#FFB800";

  return (
    <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-6">
      {(!ripping || !draw || step < 0) && (
        <div className="flex flex-col items-center gap-5">
          <PackArt
            drift
            tier={tier}
            className="w-[clamp(170px,42vw,230px)]"
            style={{
              animation: ripping ? "rattle .42s ease-in-out infinite" : "hover-float 6s ease-in-out infinite",
              filter: ripping ? "drop-shadow(0 0 60px rgba(255,184,0,.55)) brightness(1.1)" : "drop-shadow(0 30px 55px rgba(0,0,0,.6))",
            }}
          />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted" style={ripping ? { color: "#FFB800", animation: "breathe 1.2s infinite" } : undefined}>
            {ripping ? "Drawing…" : "Sealed"}
          </p>
        </div>
      )}

      {ripping && draw && step >= 0 && !sealed && (
        <div className="card w-[min(400px,92%)] px-5 py-4" style={{ boxShadow: `0 0 0 1px ${color}55, 0 0 60px -20px ${color}` }}>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Reading the draw</span>
          <dl className="mt-3 flex flex-col gap-3">
            {rungs.map(([k, v, c], i) => (
              <div key={k} className="flex items-baseline justify-between gap-4" style={{ visibility: i <= step ? "visible" : "hidden" }}>
                <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-muted">{k}</dt>
                <dd className="truncate text-right font-display text-lg font-extrabold leading-none" style={{ color: c, animation: i === step ? "stamp .42s var(--ease) both" : undefined }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {sealed && draw && (
        <div className="relative grid place-items-center">
          <span className="burst pointer-events-none absolute h-64 w-64 rounded-full" style={{ background: `radial-gradient(circle, ${color}aa, transparent 65%)` }} aria-hidden />
          <FoilCard cardId={draw.card.id} tier={draw.tier} width="min(280px, 74vw)" sweep drift />
        </div>
      )}
    </div>
  );
}
