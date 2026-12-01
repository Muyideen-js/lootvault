"use client";

/**
 * The home page's live and interactive pieces: the code tabs, the live
 * shop card, the live totals read from the pool on chain, and the
 * "who it's for" switcher.
 */

import Link from "next/link";
import { useEffect, useState } from "react";

import { Pack, Slab, Tile } from "@/components/site/art";
import { POOLS } from "@/lib/config";
import type { Snapshot } from "@/lib/mirror";

/* ── Code ──────────────────────────────────────────────────── */

const PULL = [
  [["k", "import"], ["p", " { readPool, pullPrice, requestPull,"]],
  [["p", "         waitForDraw, drawnCards, resolve } "], ["k", "from"], ["s", ' "@/lib/gacha"']],
  [],
  [["k", "const"], ["p", " pool "], ["p", "= "], ["k", "await "], ["f", "readPool"], ["p", "(POOL)"]],
  [["k", "const"], ["p", " price = "], ["f", "pullPrice"], ["p", "(pool.activePositions, pool.totalWeight, pool.surchargeBps)"]],
  [],
  [["k", "const"], ["p", " { request } = "], ["k", "await "], ["f", "requestPull"], ["p", "(buyer, POOL, pool, price)"], ["c", "  // VRF requested here"]],
  [["k", "const"], ["p", " drawn = "], ["k", "await "], ["f", "waitForDraw"], ["p", "(request)"]],
  [["k", "const"], ["p", " [card] = "], ["k", "await "], ["f", "drawnCards"], ["p", "(POOL, drawn.id)"]],
  [],
  [["k", "await "], ["f", "resolve"], ["p", "(buyer, POOL, pool, drawn, card, meta, "], ["s", '"keep"'], ["p", ")"], ["c", '  // or "cashOut"']],
] as const;

const LAUNCH = [
  [["c", "// pools.json: the whole storefront, one entry per pool"]],
  [["p", "{"]],
  [["s", '  "slug"'], ["p", ": "], ["s", '"my-pack"'], ["p", ","]],
  [["s", '  "name"'], ["p", ": "], ["s", '"MY PACK"'], ["p", ","]],
  [["s", '  "address"'], ["p", ": "], ["s", '"<pool address from /create>"'], ["p", ","]],
  [["s", '  "art"'], ["p", ": "], ["s", '"/packs/my-pack.png"'], ["p", ","]],
  [["s", '  "accent"'], ["p", ": "], ["s", '"#ff8700"']],
  [["p", "}"]],
  [],
  [["c", "// mode, price, bounds and rules are read from the chain"]],
  [["k", "const"], ["p", " pool = "], ["k", "await "], ["f", "readPool"], ["p", "(poolKey(config))"]],
] as const;

const TONE: Record<string, string> = { k: "#7aa2ff", f: "var(--accent)", s: "#8bd17c", c: "var(--muted)", p: "var(--value)" };

export function CodeTabs() {
  const [tab, setTab] = useState<"Pull" | "Launch">("Pull");
  const lines = tab === "Pull" ? PULL : LAUNCH;
  return (
    <div className="min-w-0" style={{ borderRight: "1px solid var(--hairline)" }}>
      <div className="flex items-center gap-1 px-5" style={{ borderBottom: "1px solid var(--hairline)" }}>
        {(["Pull", "Launch"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className="figure px-0 py-3.5 text-[12px]"
            style={{ marginRight: 20, color: tab === t ? "var(--text)" : "var(--muted)", borderBottom: tab === t ? "1.5px solid var(--text)" : "1.5px solid transparent" }}
          >
            {t}
          </button>
        ))}
        <a href="https://github.com/willmexi/opengacha/tree/main/lib/gacha" target="_blank" rel="noreferrer" className="figure ml-auto text-[12px]" style={{ color: "var(--muted)" }}>
          lib/gacha ↗
        </a>
      </div>
      <pre className="figure scroll-quiet m-0 overflow-x-auto px-5 py-5 text-[12.5px] leading-[2]">
        {lines.map((l, i) => (
          <div key={`${tab}-${i}`}>
            {l.length === 0 ? " " : l.map(([t, s], j) => <span key={j} style={{ color: TONE[t] }}>{s}</span>)}
          </div>
        ))}
      </pre>
    </div>
  );
}

/* ── Live pool data ───────────────────────────────────────── */

const POOL = POOLS[0];
export function useSnapshot() {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  useEffect(() => {
    if (!POOL) return;
    let alive = true;
    fetch(`/api/pool/${POOL.slug}`)
      .then((r) => r.json())
      .then((j: Snapshot) => alive && j?.pool && setSnap(j))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return snap;
}

export function LiveShop() {
  const snap = useSnapshot();
  const [copied, setCopied] = useState(false);
  const url = `lootvault/${POOL?.slug ?? "your-pack"}`;
  const art = snap?.cards.filter((c) => c.image).slice(0, 3) ?? [];
  return (
    <div className="flex min-w-0 flex-col">
      <div className="px-5 py-3.5" style={{ borderBottom: "1px solid var(--hairline)" }}>
        <span className="label">Live shop</span>
      </div>
      <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid var(--hairline)" }}>
        <Link href="/packs" className="figure text-[13px]">
          {url}
        </Link>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`${window.location.origin}/packs`);
            } catch {
              /* clipboard blocked */
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          aria-label="Copy shop link"
          className="label"
          style={{ color: copied ? "var(--accent)" : "var(--muted)" }}
        >
          {copied ? "copied" : "⧉"}
        </button>
      </div>
      <Link href="/packs" className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-8">
        <div className="flex items-end">
          {art.length >= 3
            ? art.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={c.mint}
                  src={c.image!}
                  alt=""
                  className="h-[120px] w-[86px] rounded-[3px] object-cover"
                  style={{ border: "1px solid var(--line)", marginLeft: i ? -14 : 0, transform: `rotate(${(i - 1) * 4}deg)`, boxShadow: "0 12px 24px rgba(0,0,0,.5)" }}
                />
              ))
            : [20, 280, 120].map((h, i) => (
                <div key={h} style={{ marginLeft: i ? -14 : 0, transform: `rotate(${(i - 1) * 4}deg)` }}>
                  <Slab hue={h} grade={["10", "9.5", "9"][i]} width={84} />
                </div>
              ))}
        </div>
        <p className="m-0 max-w-[34ch] text-center text-[13px] leading-[1.6]" style={{ color: "var(--muted)" }}>
          Every pool gets a real page like this one. Launch, and yours is live in one transaction.
        </p>
      </Link>
    </div>
  );
}

export function LiveTotals() {
  const snap = useSnapshot();
  const p = snap?.pool;
  const value = p ? (Number(p.totalBackingLamports) / 1e9).toFixed(2) : "—";
  const stats = [
    [p ? p.pullCount.toLocaleString("en-US") : "—", "Pulls settled"],
    [p ? `${p.activePositions}` : "—", "Cards in the case"],
    [p ? `${value} SOL` : "—", "Pool value"],
  ];
  return (
    <div className="panel" style={{ background: "var(--bg)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4" style={{ borderBottom: "1px solid var(--hairline)" }}>
        <span className="flex items-center gap-2 text-[14px]">
          <span className="heading text-[15px]">{POOL?.name ?? "Your pack"}</span>
          <span style={{ color: "var(--muted)" }}>· the demo shop on this engine</span>
        </span>
        <span className="label flex items-center gap-2" style={{ color: "var(--accent)" }}>
          <span className="inline-block size-1.5 rounded-full" style={{ background: "var(--accent)" }} /> Live totals
        </span>
      </div>
      <div className="grid grid-cols-1 py-8 sm:grid-cols-3">
        {stats.map(([v, l]) => (
          <div key={l} className="flex flex-col items-center gap-2 py-4">
            <span className="display text-[40px] sm:text-[44px]">{v}</span>
            <span className="label">{l}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4" style={{ borderTop: "1px solid var(--hairline)" }}>
        <span className="text-[13px]" style={{ color: "var(--muted)" }}>
          Same VRF, same settlement, same claim your pool gets. Read live from the chain.
        </span>
        <Link href="/packs" className="btn-corner px-4 py-3 text-[11px] leading-none">
          <span className="c c-tl" aria-hidden />
          <span className="c c-tr" aria-hidden />
          <span className="c c-bl" aria-hidden />
          <span className="c c-br" aria-hidden />
          Pull at the storefront
        </Link>
      </div>
    </div>
  );
}

/* ── Who it's for ─────────────────────────────────────────── */

const WHO = [
  { title: "NFT projects", body: "Cut your own packs with the rarity you choose. Earn on your supply and make holders' NFTs liquid." },
  { title: "Private collectors", body: "Turn a personal collection into a shop. Stock it yourself, set the price, keep 75% of every fee." },
  { title: "TCG collectors", body: "Sell graded slabs as pulls. Every card is vaulted, backed in SOL and settled on chain." },
  { title: "Projects adding gacha", body: "Bolt a provable pull machine onto an existing community: one pool, one page, no contract to write." },
];

function WhoVisual({ i }: { i: number }) {
  if (i === 0)
    return (
      <div className="flex items-center">
        {[0, 1, 2].map((v) => (
          <div key={v} style={{ marginLeft: v ? -12 : 0, transform: `rotate(${(v - 1) * 4}deg)`, boxShadow: "0 14px 30px rgba(0,0,0,.55)" }}>
            <Tile variant={v} size={128} />
          </div>
        ))}
      </div>
    );
  if (i === 1 || i === 2)
    return (
      <div className="flex items-end">
        {(i === 1 ? [200, 30, 330] : [50, 140, 260]).map((h, k) => (
          <div key={h} style={{ marginLeft: k ? -16 : 0, transform: `rotate(${(k - 1) * 5}deg)` }}>
            <Slab hue={h} grade={["9", "10", "9.5"][k]} width={112} />
          </div>
        ))}
      </div>
    );
  return (
    <div className="flex items-end gap-2">
      <Pack label={"NFT\nPack"} tone="black" width={104} />
      <Pack label={"TCG\nPack"} tone="gold" width={104} />
      <Pack label={"Token\nPack"} tone="silver" width={104} />
    </div>
  );
}

export function WhoItsFor() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setI((x) => (x + 1) % WHO.length), 6000);
    return () => clearTimeout(id);
  }, [i]);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[400px_minmax(0,1fr)]">
      <ol className="m-0 flex list-none flex-col p-0">
        {WHO.map((w, k) => (
          <li key={w.title}>
            <button onClick={() => setI(k)} aria-expanded={i === k} className="w-full px-5 py-5 text-left transition-colors" style={{ background: i === k ? "var(--surface)" : "transparent" }}>
              <span className="flex items-baseline gap-2">
                <span className="figure text-[11px]" style={{ color: "var(--accent)" }}>
                  {String(k + 1).padStart(2, "0")}
                </span>
                <span className="heading text-[15px]" style={{ color: i === k ? "var(--text)" : "var(--value)" }}>
                  {w.title}
                </span>
              </span>
              {i === k && (
                <span className="mt-3 block text-[13px] leading-[1.7]" style={{ color: "var(--muted)" }}>
                  {w.body}
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
      <div className="corners relative flex min-h-[312px] items-center justify-center" style={{ background: "var(--surface)" }}>
        <span className="c c-tl" aria-hidden />
        <span className="c c-tr" aria-hidden />
        <span className="c c-bl" aria-hidden />
        <span className="c c-br" aria-hidden />
        <div key={i} className="fade-in">
          <WhoVisual i={i} />
        </div>
      </div>
    </div>
  );
}
