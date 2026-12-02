/**
 * Display art for a pool's cards. A pool can ask (cardArt: "lootvault" in
 * pools.json) for its cards to be shown with LootVault's own generated
 * slabs instead of the images their metadata points at: the devnet demo
 * pool's fake cards borrow another project's art, and a storefront should
 * not wear that. A real pool leaves cardArt unset and shows its real NFTs.
 *
 * The card's name follows its art (the borrowed metadata names do not),
 * keeping the number its metadata gives it.
 *
 * The pick is deterministic per mint, so a card looks the same everywhere,
 * and rarer cards draw from the grander creatures.
 */

import { rarityOf } from "@/lib/reveal";

const ART = {
  grand: ["/art/slab-dragon.webp", "/art/slab-eagle.webp"],
  bold: ["/art/slab-fox.webp", "/art/slab-panther.webp", "/art/slab-dragon.webp"],
  all: [
    "/art/slab-fox.webp",
    "/art/slab-stag.webp",
    "/art/slab-turtle.webp",
    "/art/slab-owl.webp",
    "/art/slab-golem.webp",
    "/art/slab-panther.webp",
    "/art/slab-eagle.webp",
    "/art/slab-dragon.webp",
  ],
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const TITLE: Record<string, string> = {
  fox: "Ember Fox",
  stag: "Moss Stag",
  turtle: "Tide Turtle",
  owl: "Night Owl",
  golem: "Stone Golem",
  panther: "Shadow Panther",
  eagle: "Storm Eagle",
  dragon: "Elder Dragon",
};

export function lootvaultName(art: string, metaName: string | undefined): string {
  const key = art.match(/slab-(\w+)\./)?.[1] ?? "";
  const num = metaName?.match(/#\s*(\d+)/)?.[1];
  return `${TITLE[key] ?? "LootVault Card"}${num ? ` #${num}` : ""}`;
}

export function lootvaultArt(mint: string, backingLamports: bigint, evLamports: bigint): string {
  const r = rarityOf(backingLamports, evLamports);
  const set = r === "legendary" ? ART.grand : r === "epic" ? ART.bold : ART.all;
  return set[hash(mint) % set.length];
}
