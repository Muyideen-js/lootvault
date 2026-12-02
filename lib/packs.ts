/**
 * The pack catalog: every pack Explore lists and /packs?pack=<slug> opens.
 *
 * The first entry is the live pool (pools.json / pools.devnet.json). The
 * others are packs announced for launch: each has its own page, art and
 * copy, and its free pull draws from the live pool, but it shows no
 * figures and takes no paid pulls until its own pool is on chain. Then it
 * moves into pools.json and gets real numbers like the live one.
 */

import type { PackTone } from "@/components/site/art";
import { POOLS } from "@/lib/config";

export type PackBadge = "LootVault" | "Listed" | "In review" | "Own stock";

export interface PackEntry {
  slug: string;
  name: string;
  creator: string;
  blurb: string;
  /** Text printed on the pack. */
  pack: string;
  tone: PackTone;
  badges: PackBadge[];
  /** True for the pool that is on chain now. */
  live: boolean;
}

export const PACK_ART: Record<PackTone, string> = {
  black: "/art/pack-black.webp",
  gold: "/art/pack-gold.webp",
  pink: "/art/pack-pink.webp",
  silver: "/art/pack-silver.webp",
  cream: "/art/pack-cream.webp",
};

export const PACK_ACCENT: Record<PackTone, string> = {
  black: "#ff8700",
  gold: "#f5b83d",
  pink: "#ff6fb5",
  silver: "#b8c4d0",
  cream: "#e8d5a8",
};

const LIVE: PackEntry = {
  slug: POOLS[0]?.slug ?? "genesis",
  name: POOLS[0]?.name ?? "Genesis Pack",
  creator: "lootvault",
  blurb: POOLS[0]?.tagline ?? "",
  pack: "NFT\nPack",
  tone: "black",
  badges: ["LootVault"],
  live: true,
};

const UPCOMING: PackEntry[] = [
  { slug: "tcg-pack", name: "TCG Pack", creator: "lootvault", blurb: "Graded TCG slabs, tokenized and vaulted: one price, a random card, keep it or take the bid.", pack: "TCG\nPack", tone: "black", badges: ["Listed"], live: false },
  { slug: "token-pack", name: "Token Pack", creator: "lootvault", blurb: "A shelf of tokens, each position drawn at market value. Anyone can stock it and hold a position.", pack: "Token\nPack", tone: "black", badges: ["Own stock"], live: false },
  { slug: "gold-pack", name: "Gold Pack", creator: "lootvault", blurb: "Top-grade slabs only. Every card in the case backed with real SOL.", pack: "Gold\nPack", tone: "gold", badges: ["LootVault"], live: false },
  { slug: "pink-pack", name: "Bloom Pack", creator: "lootvault", blurb: "A community shop: holders stock it from whitelisted collections, everyone pulls.", pack: "Bloom\nPack", tone: "pink", badges: ["Listed"], live: false },
  { slug: "silver-pack", name: "Silver Pack", creator: "lootvault", blurb: "Mid-tier pulls with a standing buyback on every card.", pack: "Silver\nPack", tone: "silver", badges: ["LootVault"], live: false },
  { slug: "small-pool", name: "Small Pool Big Prize", creator: "lootvault", blurb: "Few cards, one big chase. Waiting on review before it lists.", pack: "Big\nPrize", tone: "black", badges: ["In review"], live: false },
  { slug: "cream-pack", name: "Cream Pack", creator: "lootvault", blurb: "A collector's own stock, sold the way a shop does.", pack: "Cream\nPack", tone: "cream", badges: ["Own stock"], live: false },
  { slug: "nft-pack-2", name: "NFT Pack", creator: "lootvault", blurb: "Any collection the pool admits, one price, a random pull.", pack: "NFT\nPack", tone: "black", badges: ["Listed"], live: false },
];

export const PACKS: PackEntry[] = [LIVE, ...UPCOMING];

/** An announced (not yet on chain) pack by slug, or undefined. */
export function upcomingPack(slug: string | null): PackEntry | undefined {
  return slug ? UPCOMING.find((p) => p.slug === slug) : undefined;
}
