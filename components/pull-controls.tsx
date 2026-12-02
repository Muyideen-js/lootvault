"use client";

/**
 * The control shelf. The free pull leads: most visitors will not connect a
 * wallet to a site they just met, and the free pull shows them the whole
 * thing (the rip, the card, the keep-or-buyback choice) with nothing
 * signed. The paid pull sits beside it with the one line on what signing
 * costs and what protects it. Both screens use this shelf.
 */

import type { Play } from "@/lib/play";

export function PullControls({ play, onDemo, upcoming = false }: { play: Play; onDemo: () => void; upcoming?: boolean }) {
  const { snapshot, stage } = play;
  const price = snapshot?.pool.priceSol ?? "…";
  const wallet = play.wallet?.toBase58();
  const paused = snapshot?.pool.acquisitionsPaused;
  // No wallet installed is not an error worth a red line: the free pull is right there.
  const noWallet = !!play.error && /no solana wallet|install phantom/i.test(play.error);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onDemo} disabled={!snapshot} className="store-cta !h-[44px] !px-5 !text-[14px]">
          Pull free <span className="store-tag">No wallet</span>
        </button>
        <button
          onClick={() => void play.pull(1)}
          disabled={upcoming || stage === "signing" || !snapshot || paused}
          className="btn-ghost px-5 py-3 text-[11px] leading-none"
        >
          {upcoming ? "Paid pulls open at launch" : paused ? "Pulls are paused" : stage === "signing" ? "Confirm in your wallet" : `Pull with wallet · ${price} SOL`}
        </button>

        <p className="m-0 ml-auto max-w-[38ch] text-[11.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
          {wallet ? (
            <>
              Paying from <span className="figure">{wallet.slice(0, 4)}…{wallet.slice(-4)}</span>. One signature, capped at the quote
              {snapshot ? ` +${(snapshot.pool.slippageBps / 100).toFixed(1)}%` : ""}.
            </>
          ) : (
            <>Try it free first: same pack, same odds, nothing to connect. A wallet is only needed for a paid pull.</>
          )}
        </p>
      </div>

      {play.error &&
        (noWallet ? (
          <p className="m-0 text-[12.5px] leading-[1.6]" style={{ color: "var(--muted)" }}>
            No wallet on this browser, no problem.{" "}
            <button onClick={onDemo} className="underline underline-offset-2" style={{ color: "var(--accent)" }}>
              Pull free instead
            </button>
          </p>
        ) : (
          <p className="m-0 text-[12.5px] leading-[1.6]" style={{ color: "var(--accent)" }}>
            {play.error}
          </p>
        ))}

      {play.openPulls.length > 0 && stage === "idle" && (
        <button
          onClick={() => void play.resume(play.openPulls[0])}
          className="self-start text-[12.5px] underline underline-offset-2"
          style={{ color: "var(--accent)" }}
        >
          {play.openPulls.length} pull{play.openPulls.length > 1 ? "s" : ""} here still need settling. Open{" "}
          {play.openPulls.length > 1 ? "the first" : "it"}
        </button>
      )}
    </div>
  );
}
