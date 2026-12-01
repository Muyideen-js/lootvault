/**
 * Site-wide demo activity: other collectors' pulls and the headline stats.
 * Generated in the browser; the footer and stat labels say it is demo data.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Card, Rarity } from "../data/cards";
import { TIERS, type TierId } from "../data/tiers";
import { mockDraw } from "./gacha";
import { rng, walletOf } from "./random";

export interface FeedItem {
  id: number;
  wallet: string;
  card: Card;
  tier: TierId;
  rarity: Rarity;
  grade: number;
  value: number;
  exit: "kept" | "sold back" | "staked";
  at: number;
}

// Cheaper tiers sell far more often.
const TIER_WEIGHTS: [TierId, number][] = [["silver", 34], ["sapphire", 24], ["gold", 20], ["platinum", 12], ["diamond", 7], ["mythic", 3]];
function pickTier(r: () => number): TierId {
  let x = r() * 100;
  for (const [t, w] of TIER_WEIGHTS) if ((x -= w) < 0) return t;
  return "silver";
}

let seq = 0;
function item(r: () => number, at: number): FeedItem {
  const tier = pickTier(r);
  const d = mockDraw(tier, r);
  const e = r();
  return { id: ++seq, wallet: walletOf(r), card: d.card, tier, rarity: d.rarity, grade: d.grade, value: d.value, exit: e < 0.55 ? "kept" : e < 0.85 ? "sold back" : "staked", at };
}

interface Live {
  feed: FeedItem[];
  stats: { opened: number; vaultValue: number; boughtBack: number; collectors: number };
  hits: FeedItem[];
}
const LiveCtx = createContext<Live | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<Live>(() => {
    const r = rng(20261201);
    const now = Date.now();
    const feed = Array.from({ length: 18 }, (_, i) => item(r, now - (i + 1) * 21_000));
    // Seed the hit wall with earlier Epic/Legendary pulls so it is never sparse.
    const hits: FeedItem[] = feed.filter((f) => f.rarity === "legendary" || f.rarity === "epic");
    for (let i = 0; hits.length < 8 && i < 4000; i++) {
      const f = item(r, now - 400_000 - i * 30_000);
      if (f.rarity === "legendary" || f.rarity === "epic") hits.push(f);
    }
    return {
      feed,
      hits: hits.slice(0, 8),
      stats: { opened: 48_213, vaultValue: 1_284_560, boughtBack: 92_340, collectors: 6_418 },
    };
  });

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const f = item(Math.random, Date.now());
      const tierPrice = TIERS.find((x) => x.id === f.tier)!.price;
      setLive((l) => ({
        feed: [f, ...l.feed].slice(0, 30),
        hits: f.rarity === "legendary" || f.rarity === "epic" ? [f, ...l.hits].slice(0, 8) : l.hits,
        stats: {
          opened: l.stats.opened + 1 + Math.floor(Math.random() * 3),
          vaultValue: l.stats.vaultValue + tierPrice * (0.6 + Math.random() * 0.5),
          boughtBack: l.stats.boughtBack + (f.exit === "sold back" ? f.value * 0.9 : 0),
          collectors: l.stats.collectors + (Math.random() < 0.18 ? 1 : 0),
        },
      }));
      t = setTimeout(tick, 2200 + Math.random() * 2600);
    };
    t = setTimeout(tick, 2000);
    return () => clearTimeout(t);
  }, []);

  return <LiveCtx.Provider value={live}>{children}</LiveCtx.Provider>;
}

export function useLive() {
  const v = useContext(LiveCtx);
  if (!v) throw new Error("useLive outside LiveProvider");
  return v;
}
