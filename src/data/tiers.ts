import type { Rarity } from "./cards";
import { RARITIES } from "./cards";

export type TierId = "silver" | "sapphire" | "gold" | "platinum" | "diamond" | "mythic";

export interface Tier {
  id: TierId;
  name: string;
  price: number;
  /** Odds in percent per rarity; sums to 100. */
  odds: Record<Rarity, number>;
  /** Foil colours for pack art and card finish. */
  a: string;
  b: string;
  ink: string;
  blurb: string;
}

/**
 * A card's vault value is a multiple of the pack price it came from, inside
 * its rarity's band. The same card from a Mythic pack carries a Mythic
 * finish and a Mythic-sized value.
 */
export const BANDS: Record<Rarity, [number, number]> = {
  common: [0.25, 0.45],
  uncommon: [0.55, 0.85],
  rare: [1.2, 2.0],
  epic: [2.2, 4.0],
  legendary: [6, 14],
};

export const TIERS: Tier[] = [
  {
    id: "silver", name: "Silver", price: 10,
    odds: { common: 58, uncommon: 26, rare: 11, epic: 4, legendary: 1 },
    a: "#E6EBF2", b: "#6E7889", ink: "#1B2230",
    blurb: "The everyday rip. Cheap, fast, and every card is graded.",
  },
  {
    id: "sapphire", name: "Sapphire", price: 25,
    odds: { common: 57, uncommon: 26.5, rare: 11.3, epic: 4, legendary: 1.2 },
    a: "#6FA4FF", b: "#10307A", ink: "#FFFFFF",
    blurb: "Deep-blue foil with a slightly kinder rare line.",
  },
  {
    id: "gold", name: "Gold", price: 50,
    odds: { common: 56, uncommon: 27, rare: 11.6, epic: 4, legendary: 1.4 },
    a: "#FFD666", b: "#8A5200", ink: "#2A1700",
    blurb: "The house favourite. Where most binders start to shine.",
  },
  {
    id: "platinum", name: "Platinum", price: 100,
    odds: { common: 55, uncommon: 27.3, rare: 12, epic: 4.1, legendary: 1.6 },
    a: "#C9F3EA", b: "#3D6E73", ink: "#0E2426",
    blurb: "Cool-tone foil and the first tier with a real chase.",
  },
  {
    id: "diamond", name: "Diamond", price: 250,
    odds: { common: 54, uncommon: 27.5, rare: 12.5, epic: 4.2, legendary: 1.8 },
    a: "#9CF3FF", b: "#1F5DA8", ink: "#03203A",
    blurb: "Prismatic foil. Built for collectors chasing Legendaries.",
  },
  {
    id: "mythic", name: "Mythic", price: 1000,
    odds: { common: 52, uncommon: 28, rare: 13.5, epic: 4.5, legendary: 2 },
    a: "#FF7AD9", b: "#5A13A8", ink: "#FFFFFF",
    blurb: "The top shelf. The best odds and the biggest hits in the vault.",
  },
];

export const TIER_BY_ID = Object.fromEntries(TIERS.map((t) => [t.id, t])) as Record<TierId, Tier>;

/** Expected vault value of one pack, in dollars (uniform inside each band). */
export function evOf(t: Tier) {
  return RARITIES.reduce((s, r) => s + (t.odds[r] / 100) * t.price * ((BANDS[r][0] + BANDS[r][1]) / 2), 0);
}

/** Odds as a percentage string, keeping digits on the long tail. */
export function formatOdds(pct: number): string {
  if (pct <= 0) return "—";
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  return `${pct.toPrecision(2)}%`;
}

/** "1 in N" for a percentage. */
export const oneIn = (pct: number) => `1 in ${Math.round(100 / pct).toLocaleString("en-US")}`;
