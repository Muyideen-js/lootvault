"use client";

/**
 * The Explore directory: tabs, search, sort and the pool grid. The live
 * pool reads its numbers from the chain; the other slots are demo pools,
 * badged "Demo", with demo figures (shown before launch).
 */

import Link from "next/link";
import { useMemo, useState } from "react";

import { Pack, type PackTone } from "@/components/site/art";
import { LogoMark } from "@/components/logo";
import { useSnapshot } from "@/components/site/home-live";
import { POOLS } from "@/lib/config";

type Badge = "LootVault" | "Listed" | "In review" | "Own stock";

interface Entry {
  slug: string;
  name: string;
  creator: string;
  blurb: string;
  pack: string;
  tone: PackTone;
  badges: Badge[];
  live: boolean;
  /** Demo figures for the sample pools: items, pool value (SOL), pulls. */
  demo?: [number, number, number];
}

const LIVE: Entry = {
  slug: POOLS[0]?.slug ?? "devnet-demo",
  name: POOLS[0]?.name ?? "Devnet demo pack",
  creator: "lootvault",
  blurb: POOLS[0]?.tagline ?? "",
  pack: "NFT\nPack",
  tone: "black",
  badges: ["LootVault"],
  live: true,
};

const SAMPLES: Entry[] = [
  { slug: "tcg-pack", name: "TCG Pack", creator: "lootvault", blurb: "Graded TCG slabs, tokenized and vaulted: one price, a random card, keep it or take the bid.", pack: "TCG\nPack", tone: "black", badges: ["Listed"], live: false, demo: [48, 62, 1284] },
  { slug: "token-pack", name: "Token Pack", creator: "lootvault", blurb: "A shelf of tokens, each position drawn at market value. Anyone can stock it and hold a position.", pack: "Token\nPack", tone: "black", badges: ["Own stock"], live: false, demo: [60, 18, 412] },
  { slug: "gold-pack", name: "Gold Pack", creator: "your-project", blurb: "Top-grade slabs only. Every card in the case backed with real SOL.", pack: "Gold\nPack", tone: "gold", badges: ["LootVault"], live: false, demo: [24, 96, 233] },
  { slug: "pink-pack", name: "Bloom Pack", creator: "your-project", blurb: "A community shop: holders stock it from whitelisted collections, everyone pulls.", pack: "Bloom\nPack", tone: "pink", badges: ["Listed"], live: false, demo: [71, 31, 957] },
  { slug: "silver-pack", name: "Silver Pack", creator: "your-project", blurb: "Mid-tier pulls with a standing buyback on every card.", pack: "Silver\nPack", tone: "silver", badges: ["LootVault"], live: false, demo: [55, 22, 388] },
  { slug: "small-pool", name: "Small Pool Big Prize", creator: "your-project", blurb: "Few cards, one big chase. Waiting on review before it lists.", pack: "Big\nPrize", tone: "black", badges: ["In review"], live: false, demo: [9, 40, 61] },
  { slug: "cream-pack", name: "Cream Pack", creator: "your-project", blurb: "A collector's own stock, sold the way a shop does.", pack: "Cream\nPack", tone: "cream", badges: ["Own stock"], live: false, demo: [33, 14, 145] },
  { slug: "nft-pack-2", name: "NFT Pack", creator: "your-project", blurb: "Any collection the pool admits, one price, a random pull.", pack: "NFT\nPack", tone: "black", badges: ["Listed"], live: false, demo: [87, 53, 1702] },
];

const ALL = [LIVE, ...SAMPLES];

const TABS = [
  { k: "all", label: "All", test: () => true },
  { k: "listed", label: "Listed on LootVault", test: (e: Entry) => e.badges.includes("Listed") },
  { k: "review", label: "In review", test: (e: Entry) => e.badges.includes("In review") },
  { k: "own", label: "LootVault only", test: (e: Entry) => e.badges.includes("LootVault") || e.badges.includes("Own stock") },
] as const;

function Card({ e, i }: { e: Entry; i: number }) {
  const snap = useSnapshot();
  const p = e.live ? snap?.pool : undefined;
  const stats: [string, string][] = [
    [p ? `${p.activePositions}` : e.demo ? `${e.demo[0]}` : "—", "Items"],
    [p ? `${(Number(p.totalBackingLamports) / 1e9).toFixed(0)} SOL` : e.demo ? `${e.demo[1]} SOL` : "—", "Pool value"],
    [p ? `${p.pullCount}` : e.demo ? e.demo[2].toLocaleString("en-US") : "—", "Pulls"],
  ];
  const body = (
    <>
      <div className="relative flex h-[270px] items-end justify-center pb-5" style={{ background: "var(--surface)" }}>
        <span className="absolute left-3 top-3 flex gap-1.5">
          {e.badges.map((b) => (
            <span
              key={b}
              className="label px-1.5 py-1 text-[8.5px]"
              style={b === "Listed" ? { background: "var(--accent)", color: "#120800" } : { border: "1px solid var(--line)", color: "var(--muted)" }}
            >
              {b === "Listed" ? "Listed on LootVault" : b}
            </span>
          ))}
        </span>
        {!e.live && (
          <span className="label absolute right-3 top-3 px-1.5 py-1 text-[8.5px]" style={{ border: "1px solid var(--line)" }}>
            Demo
          </span>
        )}
        <div className="transition-transform duration-500 [transition-timing-function:var(--ease)] group-hover:-translate-y-2 group-hover:rotate-[-3deg] group-hover:scale-[1.04]" style={{ filter: "drop-shadow(0 18px 24px rgba(0,0,0,.55))" }}>
          <Pack label={e.pack} tone={e.tone} width={124} />
        </div>
      </div>
      <div className="px-5 py-5">
        <div className="flex items-center gap-3">
          <span className="flex size-[24px] shrink-0 items-center justify-center" style={{ background: "var(--well)", border: "1px solid var(--hairline)" }}>
            <LogoMark size={16} />
          </span>
          <div className="min-w-0">
            <p className="heading m-0 truncate text-[14px]">{e.name}</p>
            <p className="m-0 truncate text-[11px]" style={{ color: "var(--muted)" }}>
              /{e.slug} · by @{e.creator}
            </p>
          </div>
        </div>
        <p className="m-0 mt-3 line-clamp-2 min-h-[40px] text-[12.5px] leading-[1.6]" style={{ color: "var(--muted)" }}>
          {e.blurb}
        </p>
        <div className="mt-4 grid grid-cols-3">
          {stats.map(([v, l]) => (
            <div key={l}>
              <p className="figure m-0 text-[13px]" style={{ color: "var(--text)" }}>
                {v}
              </p>
              <p className="label m-0 mt-1">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
  // Every card opens the live pull screen: the sample pools are dressing
  // for the directory, the devnet pool behind /packs is the real one.
  return (
    <Link href="/packs" className="stagein group block" style={{ background: "var(--bg)", ["--i" as string]: i }}>
      {body}
    </Link>
  );
}

export function ExploreGrid() {
  const [tab, setTab] = useState<(typeof TABS)[number]["k"]>("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const t = TABS.find((x) => x.k === tab)!;
    const s = q.trim().toLowerCase();
    return ALL.filter(t.test).filter((e) => !s || `${e.name} ${e.slug} ${e.creator}`.toLowerCase().includes(s));
  }, [tab, q]);

  return (
    <>
      <div className="flex flex-wrap items-stretch" style={{ borderBlock: "1px dashed var(--line)" }}>
        <div className="scroll-quiet flex overflow-x-auto">
          {TABS.map((t) => {
            const n = ALL.filter(t.test).length;
            const on = t.k === tab;
            return (
              <button
                key={t.k}
                type="button"
                onClick={() => setTab(t.k)}
                className="label shrink-0 px-5 py-4 transition-colors"
                style={{ borderRight: "1px solid var(--hairline)", background: on ? "var(--surface)" : "transparent", color: on ? "var(--text)" : "var(--muted)" }}
              >
                {t.label} {n > 0 && <span style={{ color: on ? "var(--muted)" : "var(--faint)" }}>&nbsp;{n}</span>}
              </button>
            );
          })}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, slug or creator"
          className="min-w-[200px] flex-1 bg-transparent px-5 py-4 text-[12.5px] outline-none"
          style={{ color: "var(--text)", borderLeft: "1px solid var(--hairline)" }}
        />
        <span className="label flex items-center gap-2 px-5 py-4" style={{ borderLeft: "1px solid var(--hairline)" }}>
          Pull volume <span aria-hidden>▾</span>
        </span>
      </div>
      {list.length ? (
        <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3" style={{ background: "var(--hairline)" }}>
          {list.map((e, i) => (
            <Card key={`${tab}-${e.slug}`} e={e} i={i} />
          ))}
        </div>
      ) : (
        <p className="label m-0 px-8 py-20 text-center">No pool matches that search.</p>
      )}
    </>
  );
}
