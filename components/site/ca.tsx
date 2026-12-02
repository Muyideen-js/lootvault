"use client";

/**
 * The $LOOT contract address: a pill for the bar, a block for the token
 * section. Until TOKEN_CA is set both say "Coming soon"; after, they copy
 * the address and link out to this chain's launchpad, chart and explorer.
 */

import { useState } from "react";

import { TOKEN, TOKEN_CHAIN, shortCA, tokenLinks } from "@/lib/token";

function useCopy() {
  const [copied, setCopied] = useState(false);
  return {
    copied,
    copy: (text: string) => {
      void navigator.clipboard?.writeText(text).catch(() => undefined);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    },
  };
}

const Dot = ({ live }: { live?: boolean }) => (
  <span className="relative flex size-[6px]" aria-hidden>
    {!live && <span className="absolute inset-0 animate-ping rounded-full" style={{ background: "var(--accent)", opacity: 0.6 }} />}
    <span className="relative size-[6px] rounded-full" style={{ background: live ? "var(--uncommon, #3ddc84)" : "var(--accent)" }} />
  </span>
);

export function CAPill() {
  const ca = TOKEN.TOKEN_CA.trim();
  const { copied, copy } = useCopy();
  if (!ca)
    return (
      <span className="figure hidden h-[34px] items-center gap-2 px-3 text-[11px] lg:flex" style={{ border: "1px solid var(--line)", color: "var(--muted)" }}>
        <Dot />
        CA: <span className="animate-pulse" style={{ color: "var(--accent)" }}>Coming soon</span>
      </span>
    );
  return (
    <button
      type="button"
      onClick={() => copy(ca)}
      title="Copy contract address"
      className="figure hidden h-[34px] items-center gap-2 px-3 text-[11px] transition-colors hover:border-[var(--accent)] lg:flex"
      style={{ border: "1px solid var(--line)", color: "var(--value)" }}
    >
      <Dot live />
      {copied ? "Copied" : shortCA(ca)}
    </button>
  );
}

export function CABlock() {
  const ca = TOKEN.TOKEN_CA.trim();
  const { copied, copy } = useCopy();
  return (
    <div className="panel p-6" style={{ background: "var(--bg)" }}>
      <p className="label m-0">Contract address · {TOKEN_CHAIN.name}</p>
      {!ca ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="heading m-0 text-[26px]">
              CA: <span className="animate-pulse" style={{ color: "var(--accent)" }}>Coming soon</span>
            </p>
            <p className="m-0 mt-2 text-[13px]" style={{ color: "var(--muted)" }}>
              The address appears here the moment ${TOKEN.ticker} is live. Never trust a CA posted anywhere else.
            </p>
          </div>
          <a href={TOKEN.x} target="_blank" rel="noreferrer" className="btn-solid px-5 py-[12px] text-[11px] leading-none">
            Follow on X for launch
          </a>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 p-3" style={{ border: "1px solid var(--line)", background: "var(--well)" }}>
            <code className="figure min-w-0 flex-1 break-all text-[13px]">{ca}</code>
            <button type="button" onClick={() => copy(ca)} className="btn-solid px-4 py-[10px] text-[11px] leading-none">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tokenLinks(ca).map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-[9px] text-[11px] leading-none">
                {l.name} ↗
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
