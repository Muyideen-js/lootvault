import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { CONFIG } from "../config";
import { getCA, tokenLinks } from "../lib/ca";
import { truncateAddr } from "../lib/format";
import { useToast } from "./Toast";

function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
export { XIcon };

function useCopy() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    toast("Copied!");
    setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copy };
}

const SoonPill = ({ small }: { small?: boolean }) => (
  <span
    className={`inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 font-semibold text-ink ${
      small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
    }`}
  >
    <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-primary" />
    CA: <span className="soft-pulse text-primary">Coming soon</span>
  </span>
);

/**
 * Contract-address block. Driven by CONFIG.TOKEN_CA.
 * variant: "pill" (navbar) | "inline" (hero/footer) | "card" (tokenomics)
 */
export function CABlock({ variant = "inline" }: { variant?: "pill" | "inline" | "card" }) {
  const ca = getCA();
  const { copied, copy } = useCopy();
  const links = ca ? tokenLinks(ca) : null;

  if (variant === "pill") {
    if (!ca) return <SoonPill small />;
    return (
      <button
        onClick={() => copy(ca)}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs transition hover:border-primary/50"
        title="Copy contract address"
      >
        <span className="h-2 w-2 rounded-full bg-up" />
        {truncateAddr(ca)}
        {copied ? <Check className="h-3.5 w-3.5 text-up" /> : <Copy className="h-3.5 w-3.5 text-muted" />}
      </button>
    );
  }

  const linkBtns = links && (
    <div className="flex flex-wrap gap-2">
      <a className="btn-ghost !px-3 !py-2 text-xs" href={links.pumpFun} target="_blank" rel="noreferrer">
        pump.fun <ExternalLink className="h-3.5 w-3.5" />
      </a>
      <a className="btn-ghost !px-3 !py-2 text-xs" href={links.dexScreener} target="_blank" rel="noreferrer">
        DexScreener <ExternalLink className="h-3.5 w-3.5" />
      </a>
      <a className="btn-ghost !px-3 !py-2 text-xs" href={links.solscan} target="_blank" rel="noreferrer">
        Solscan <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );

  if (variant === "inline") {
    if (!ca)
      return (
        <div className="flex flex-wrap items-center gap-3">
          <SoonPill />
          <a href={CONFIG.socials.x} target="_blank" rel="noreferrer" className="btn-ghost !py-2 text-xs">
            <XIcon className="h-3.5 w-3.5" /> Follow on X for launch
          </a>
        </div>
      );
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => copy(ca)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-sm transition hover:border-primary/50"
        >
          <span className="text-muted">CA</span> {truncateAddr(ca)}
          {copied ? <Check className="h-4 w-4 text-up" /> : <Copy className="h-4 w-4 text-muted" />}
        </button>
        {linkBtns}
      </div>
    );
  }

  // card
  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Contract address · {CONFIG.chain}</p>
      {!ca ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-2xl font-bold sm:text-3xl">
              CA: <span className="text-gradient soft-pulse">Coming soon</span>
            </p>
            <p className="mt-1 text-sm text-muted">The address appears here the second ${CONFIG.ticker} is live. Never trust a CA posted anywhere else.</p>
          </div>
          <a href={CONFIG.socials.x} target="_blank" rel="noreferrer" className="btn-primary shrink-0">
            <XIcon /> Follow on X for launch
          </a>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-bg/60 p-3 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 break-all font-mono text-sm sm:text-base">{ca}</code>
            <button onClick={() => copy(ca)} className="btn-primary shrink-0 !py-2">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {linkBtns}
        </div>
      )}
    </div>
  );
}
