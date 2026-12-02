"use client";

/**
 * User profile. Before launch it holds the connected Elysium wallet and the
 * free pulls made in this browser; positions, earnings and deposits arrive
 * with the Elysium pack contract, and the page says so rather than showing
 * empty money figures.
 */

import { useState } from "react";
import Link from "next/link";

import { FreePullHistory, useFreePulls } from "@/components/demo-choice";
import { connectEvm, friendlyEvmError, useEvmAccount, useHype } from "@/lib/elysium";

/* What is behind the connect button, said before anyone clicks it. */
const WHAT = [
  [
    "Pulls waiting on you",
    "Every pull you make stays here until you keep the card, take the buyback or relist it, so a draw is never lost because you closed the tab.",
  ],
  [
    "Cards you hold in pools",
    "What each one is backed by, what it has earned from pulls so far, and the two ways out: claim the earnings, or withdraw the card itself.",
  ],
  [
    "Deposits",
    "Put a card from your wallet into a pool that takes them, at a backing you choose. It earns a share of every pull while it sits in the draw.",
  ],
] as const;

export default function ProfileScreen() {
  const w = useEvmAccount();
  const free = useFreePulls();
  const hype = useHype();
  const [err, setErr] = useState<string | null>(null);
  const kept = free.list.filter((p) => p.exit === "keep").length;
  const bought = free.list.filter((p) => p.exit === "buyback").reduce((s, p) => s + Number(p.buybackSol), 0);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
      <main className="frame flex min-h-[calc(100vh-var(--nav-h))] flex-col">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-6 py-7 sm:px-8" style={{ borderBottom: "1px dashed var(--line)" }}>
          <div className="min-w-0">
            <span className="label">{w ? "User profile · Elysium" : "Not connected"}</span>
            <h1 className="heading m-0 mt-2 text-[24px] leading-none">{w ? `${w.slice(0, 6)}…${w.slice(-4)}` : "Your profile"}</h1>
            {w && (
              <p className="figure m-0 mt-1.5 truncate text-[13px]" style={{ color: "var(--muted)" }}>
                {w}
              </p>
            )}
            <p className="m-0 mt-2.5 max-w-[70ch] text-[13.5px] leading-[1.6]" style={{ color: "var(--muted)" }}>
              Your pulls, the cards you hold in pools and what they earn, all in one place on Elysium.
            </p>
          </div>
        </header>

        <div className="cells sm:grid-cols-2 lg:grid-cols-4" style={{ borderInline: "none", borderTop: "none" }}>
          <Figure k="Free pulls" v={String(free.list.length)} />
          <Figure k="Kept" v={String(kept)} />
          <Figure k="Taken as buyback" v={free.list.length ? hype(bought) : "—"} lead />
          <Figure k="Positions" v="At launch" />
        </div>

        <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch">
          <section className="order-2 lg:order-1" style={{ borderRight: "1px solid var(--hairline)" }}>
            <div className="flex justify-center px-6 py-8 sm:px-8" style={{ borderBottom: "1px solid var(--hairline)" }}>
              {free.list.length ? (
                <FreePullHistory list={free.list} />
              ) : (
                <p className="m-0 text-[13px]" style={{ color: "var(--muted)" }}>
                  No pulls yet.{" "}
                  <Link href="/packs" className="underline underline-offset-2" style={{ color: "var(--accent)" }}>
                    Pull a pack free
                  </Link>
                </p>
              )}
            </div>
            <div className="px-6 py-3.5 sm:px-8" style={{ borderBottom: "1px solid var(--hairline)", background: "var(--cell)" }}>
              <span className="label">Opening at launch</span>
            </div>
            <ul className="rows m-0 list-none p-0">
              {WHAT.map(([t, d]) => (
                <li key={t} className="px-5 py-4">
                  <p className="heading m-0 text-[13px]">{t}</p>
                  <p className="m-0 mt-1.5 max-w-[70ch] text-[13px] leading-[1.6]" style={{ color: "var(--muted)" }}>
                    {d}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="order-1 flex flex-col items-center gap-4 px-6 py-12 text-center lg:order-2" style={{ background: "var(--well)" }}>
            {w ? (
              <>
                <span className="label" style={{ color: "var(--accent)" }}>
                  Wallet connected
                </span>
                <p className="m-0 max-w-[34ch] text-[13.5px] leading-[1.65]" style={{ color: "var(--muted)" }}>
                  This wallet is set for Elysium. Paid pulls, positions and deposits open here at launch.
                </p>
                <Link href="/packs" className="btn-solid px-5 py-3 text-[11px] leading-none">
                  Pull a pack
                </Link>
              </>
            ) : (
              <>
                <span className="label">No wallet connected</span>
                <p className="m-0 max-w-[34ch] text-[13.5px] leading-[1.65]" style={{ color: "var(--muted)" }}>
                  Connecting only reads your address and puts your wallet on Elysium. Nothing moves until you sign for it.
                </p>
                <button
                  onClick={() => {
                    setErr(null);
                    void connectEvm().catch((e) => setErr(friendlyEvmError(e)));
                  }}
                  className="btn-solid px-5 py-3 text-[11px] leading-none"
                >
                  Connect wallet
                </button>
                {err && (
                  <p className="m-0 max-w-[380px] text-[12px] leading-[1.6]" style={{ color: "var(--accent-lit)" }}>
                    {err}
                  </p>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function Figure({ k, v, lead = false }: { k: string; v: string; lead?: boolean }) {
  return (
    <div className="px-6 py-5 sm:px-8">
      <span className="label">{k}</span>
      <p className="figure m-0 mt-2 text-[22px] leading-none" style={{ color: lead ? "var(--accent)" : "var(--text)" }}>
        {v}
      </p>
    </div>
  );
}
