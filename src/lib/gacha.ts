/**
 * One draw, from a provably fair digest to a graded card.
 *
 * The reveal model (rarity as a band, odds formatted for the long tail, a
 * grade on every card) follows the source storefront this site is forked
 * from (MIT, see LICENSE). Draws here are computed in the browser for the
 * demo; at launch they settle on chain.
 */
import { CARDS, RARITIES, type Card, type Rarity } from "../data/cards";
import { BANDS, TIER_BY_ID, type TierId } from "../data/tiers";
import { floatsOf, hmacHex } from "./fair";

export interface Draw {
  card: Card;
  tier: TierId;
  rarity: Rarity;
  grade: number;
  value: number;
  /** The rarity roll, 0..1. */
  roll: number;
  digest: string;
}

export const GRADE_LABEL: Record<number, string> = { 10: "Gem Mint", 9.5: "Mint+", 9: "Mint", 8.5: "Near Mint+", 8: "Near Mint", 7: "Excellent" };

function gradeOf(f: number) {
  if (f < 0.05) return 7;
  if (f < 0.2) return 8;
  if (f < 0.45) return 8.5;
  if (f < 0.75) return 9;
  if (f < 0.93) return 9.5;
  return 10;
}

/** Map a roll in [0,1) onto a tier's odds table, lowest rarity first. */
export function rarityAt(tier: TierId, roll: number): Rarity {
  const odds = TIER_BY_ID[tier].odds;
  let acc = 0;
  for (const r of RARITIES) {
    acc += odds[r] / 100;
    if (roll < acc) return r;
  }
  return "legendary";
}

export function drawFrom(tier: TierId, serverSeed: string, clientSeed: string, nonce: number): Draw {
  const digest = hmacHex(serverSeed, `${clientSeed}:${nonce}`);
  const [f1, f2, f3, f4] = floatsOf(digest);
  const rarity = rarityAt(tier, f1);
  const pool = CARDS.filter((c) => c.rarity === rarity);
  const card = pool[Math.floor(f2 * pool.length)];
  const [lo, hi] = BANDS[rarity];
  const value = Math.round(TIER_BY_ID[tier].price * (lo + (hi - lo) * f3) * 100) / 100;
  return { card, tier, rarity, grade: gradeOf(f4), value, roll: f1, digest };
}

/** A quick non-fair draw for decoration (live feeds, seeded listings). */
export function mockDraw(tier: TierId, r: () => number): Omit<Draw, "digest"> {
  const roll = r();
  const rarity = rarityAt(tier, roll);
  const pool = CARDS.filter((c) => c.rarity === rarity);
  const card = pool[Math.floor(r() * pool.length)];
  const [lo, hi] = BANDS[rarity];
  const value = Math.round(TIER_BY_ID[tier].price * (lo + (hi - lo) * r()) * 100) / 100;
  return { card, tier, rarity, grade: gradeOf(r()), value, roll };
}

export const certOf = (digest: string) => `LV-${digest.slice(0, 4).toUpperCase()}-${digest.slice(4, 8).toUpperCase()}`;
