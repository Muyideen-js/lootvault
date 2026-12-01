/**
 * The reel: a strip of cards that spins and lands dead centre on the one
 * you drew.
 *
 * Ported from the source storefront's spinner (MIT, see LICENSE); the
 * physics are kept intact:
 *  - rAF against an inline transform, never a CSS animation, so the reel
 *    can hand off from constant speed to braking at a moment it cannot know
 *    in advance (when the draw lands).
 *  - Speed is pinned to the window (screens/second), stride to the card.
 *  - Landing = quartic run-out to an overshoot, then a cubic settle back onto
 *    the mark, ending a whole number of strides past `phase`.
 *  - Measure with getComputedStyle().width: fractional and unscaled.
 * Reduced motion: the strip does not travel; the winning tile is marked.
 * Mount a fresh reel per pull (key it): restarting the loop resets it.
 */
import { useEffect, useRef, useState } from "react";

const TILES = 16;
const GAP = 0.08;
const SPEED_SCREENS_PER_SEC = 2.4;
const LAND_TRAVEL = 16;
const SETTLE_AT = 0.93;
const OVERSHOOT = 0.12;
const SETTLE_HOLD_MS = 380;

export function Reel({
  spinning,
  landing,
  onLanded,
  faces,
  winner,
  glow = "#FFB800",
  landMs = 4600,
}: {
  spinning: boolean;
  landing: boolean;
  onLanded: () => void;
  faces: string[];
  winner: string | null;
  glow?: string;
  landMs?: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spinningRef = useRef(spinning);
  const landingRef = useRef(landing);
  const onLandedRef = useRef(onLanded);
  spinningRef.current = spinning;
  landingRef.current = landing;
  onLandedRef.current = onLanded;
  const [stopped, setStopped] = useState(false);
  const [winnerTile, setWinnerTile] = useState<number | null>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = boxRef.current!;
    const track = trackRef.current!;
    let offset = 0;
    let last = 0;
    let decelerating = false;
    let startedAt = 0;
    let from = 0;
    let to = 0;
    let raf = 0;
    let handoff = 0;

    const metrics = () => {
      const first = track.firstElementChild as HTMLElement | null;
      const cw = first ? parseFloat(getComputedStyle(first).width) || 1 : 1;
      const boxW = parseFloat(getComputedStyle(box).width) || box.clientWidth;
      return { boxW, s: cw * (1 + GAP) || 1, phase: cw / 2 - boxW / 2 };
    };

    const park = () => {
      const { s: stride, phase } = metrics();
      const k = Math.floor(TILES / 2);
      track.style.transform = `translate3d(${-(phase + k * stride)}px, 0, 0)`;
      setWinnerTile(k % TILES);
      setStopped(true);
      handoff = window.setTimeout(() => onLandedRef.current(), SETTLE_HOLD_MS);
    };

    if (still) {
      let wait = 0;
      if (landingRef.current) park();
      else
        wait = window.setInterval(() => {
          if (!landingRef.current) return;
          window.clearInterval(wait);
          park();
        }, 120);
      return () => {
        window.clearInterval(wait);
        window.clearTimeout(handoff);
      };
    }

    const frame = (t: number) => {
      const { s, phase, boxW } = metrics();
      const dt = last === 0 ? 0 : Math.min(0.05, (t - last) / 1000);
      last = t;
      let done = false;

      if (!decelerating) {
        if (spinningRef.current) offset += SPEED_SCREENS_PER_SEC * boxW * dt;
        if (landingRef.current) {
          decelerating = true;
          startedAt = t;
          from = offset;
          const strides = Math.ceil((offset + LAND_TRAVEL * s - phase) / s);
          to = phase + strides * s;
          setWinnerTile(((strides % TILES) + TILES) % TILES);
        }
      } else {
        const p = Math.min(1, (t - startedAt) / landMs);
        const peak = to + OVERSHOOT * s;
        if (p < SETTLE_AT) {
          const q = p / SETTLE_AT;
          offset = from + (peak - from) * (1 - Math.pow(1 - q, 4));
        } else {
          const q = (p - SETTLE_AT) / (1 - SETTLE_AT);
          offset = peak + (to - peak) * (1 - Math.pow(1 - q, 3));
        }
        done = p >= 1;
      }

      // Wrap by whole strides: keeps offset mod s, so the landing target stays valid.
      const wrapped = offset % (s * TILES);
      track.style.transform = `translate3d(${-wrapped}px, 0, 0)`;

      if (done) {
        setStopped(true);
        handoff = window.setTimeout(() => onLandedRef.current(), SETTLE_HOLD_MS);
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(handoff);
    };
    // Built once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={boxRef}
      className="relative flex h-[clamp(260px,42vh,380px)] w-full items-center overflow-hidden"
      style={{
        ["--cw" as string]: "clamp(118px, 30vw, 170px)",
        maskImage: "linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent)",
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 13%, #000 87%, transparent)",
      }}
    >
      <div ref={trackRef} className="flex shrink-0 items-center will-change-transform" style={{ gap: `calc(var(--cw) * ${GAP})` }}>
        {Array.from({ length: TILES * 2 }, (_, i) => {
          const tile = i % TILES;
          const face = winnerTile !== null && tile === winnerTile && winner ? winner : faces[tile % faces.length];
          const lit = stopped && tile === winnerTile;
          return (
            <div
              key={i}
              className="shrink-0 overflow-hidden rounded-[10px]"
              style={{
                width: "var(--cw)",
                aspectRatio: "320 / 444",
                boxShadow: lit ? `0 0 0 2px ${glow}, 0 0 50px ${glow}99` : "0 18px 30px -10px rgba(0,0,0,.6)",
                transform: lit ? "scale(1.06)" : undefined,
                transition: "box-shadow .5s var(--ease), transform .5s var(--ease)",
              }}
            >
              <img src={face} alt="" className="h-full w-full" draggable={false} />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2" style={{ opacity: stopped ? 0 : 1, transition: "opacity .3s" }}>
        <span className="absolute inset-y-4 left-1/2 w-0.5 -translate-x-1/2" style={{ background: "linear-gradient(to bottom, transparent, #FFB800 16%, #FFB800 84%, transparent)" }} />
        <span className="absolute left-1/2 top-2 -translate-x-1/2" style={{ borderInline: "7px solid transparent", borderTop: "9px solid #FFB800" }} />
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2" style={{ borderInline: "7px solid transparent", borderBottom: "9px solid #FFB800" }} />
      </div>
    </div>
  );
}
