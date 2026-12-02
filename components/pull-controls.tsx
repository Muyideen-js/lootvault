"use client";

/**
 * The control shelf. The free pull leads: most visitors will not connect a
 * wallet to a site they just met, and the free pull shows them the whole
 * thing (the rip, the card, the keep-or-buyback choice) with nothing
 * signed. The paid pull sits beside it, priced in HYPE; it opens with the
 * Elysium pack contract (PAID_PULLS_LIVE), and until then says so. Both
 * screens use this shelf.
 */

import { PAID_PULLS_LIVE, useHype } from "@/lib/elysium";
import type { Play } from "@/lib/play";

export function PullControls({ play, onDemo, upcoming = false }: { play: Play; onDemo: () => void; upcoming?: boolean }) {
  const { snapshot, stage } = play;
  const hype = useHype();
  const paused = snapshot?.pool.acquisitionsPaused;
  const open = PAID_PULLS_LIVE && !upcoming;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onDemo} disabled={!snapshot} className="store-cta !h-[44px] !px-5 !text-[14px]">
          Pull free <span className="store-tag">No wallet</span>
        </button>
        <button
          onClick={() => void play.pull(1)}
          disabled={!open || stage === "signing" || !snapshot || paused}
          className="btn-ghost px-5 py-3 text-[11px] leading-none"
        >
          {!open
            ? "Paid pulls open at launch"
            : paused
              ? "Pulls are paused"
              : stage === "signing"
                ? "Confirm in your wallet"
                : `Pull with wallet · ${snapshot ? hype(snapshot.pool.priceSol) : "…"}`}
        </button>

        <p className="m-0 ml-auto max-w-[38ch] text-[11.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
          Try it free: same pack, same odds, nothing to connect. Paid pulls in HYPE on Elysium open at launch.
        </p>
      </div>

      {open && play.error && (
        <p className="m-0 text-[12.5px] leading-[1.6]" style={{ color: "var(--accent)" }}>
          {play.error}
        </p>
      )}
    </div>
  );
}
