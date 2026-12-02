"use client";

/**
 * The Explore directory: tabs, search, sort and the pool grid. The live
 * pool reads its numbers from the chain; the packs announced for launch
 * are badged "Coming soon" and show no figures until their pools are live.
 */

import Link from "next/link";
import { useMemo, useState } from "react";

import { Pack } from "@/components/site/art";
import { LogoMark } from "@/components/logo";
import { useSnapshot } from "@/components/site/home-live";
import { PACKS, type PackEntry } from "@/lib/packs";
import { useHype } from "@/lib/elysium";

type Entry = PackEntry;
const ALL = PACKS;

const TABS = [
  { k: "all", label: "All", test: () => true },
  { k: "listed", label: "Listed on LootVault", test: (e: Entry) => e.badges.includes("Listed") },
  { k: "review", label: "In review", test: (e: Entry) => e.badges.includes("In review") },
  { k: "own", label: "LootVault only", test: (e: Entry) => e.badges.includes("LootVault") || e.badges.includes("Own stock") },
] as const;

function Card({ e, i }: { e: Entry; i: number }) {
  const hype = useHype();
  const snap = useSnapshot();
  const p = e.live ? snap?.pool : undefined;
  const stats: [string, string][] = [
    [p ? `${p.activePositions}` : "—", "Items"],
    [p ? hype(Number(p.totalBackingLamports) / 1e9, 2) : "—", "Pool value"],
    [p ? `${p.pullCount}` : "—", "Pulls"],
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
          <span className="label absolute right-3 top-3 px-1.5 py-1 text-[8.5px]" style={{ border: "1px solid var(--accent)", color: "var(--accent)" }}>
            Coming soon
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
  // Every pack opens its own page; the live one is the pool itself.
  return (
    <Link href={e.live ? "/packs" : `/packs?pack=${e.slug}`} className="stagein group block" style={{ background: "var(--bg)", ["--i" as string]: i }}>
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
