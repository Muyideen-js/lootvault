import { CONFIG } from "../config";

const T = `$${CONFIG.ticker}`;
const BB = `${Math.round(CONFIG.buybackRate * 100)}%`;

export const STEPS = [
  { title: "Pick a pack", body: "Six foil tiers from $10 to $1,000. Every tier publishes its odds and value bands before you buy." },
  { title: "Rip it", body: "The draw is provably fair: a committed server seed, your client seed and a nonce decide the card. Verify any pull." },
  { title: "Read the slab", body: "Rarity, grade, card and vault value print one line at a time. Every card comes graded VG 7 to 10." },
  { title: "Keep, sell or stake", body: `Keep it in your binder, sell it back instantly for ${BB} of its vault value, or stake it to earn yield by rarity.` },
];

export const UTILITY = [
  { title: "Holder rewards", body: `40% of every pack's margin streams to ${T} holders, paid weekly by snapshot.`, icon: "gift" },
  { title: "Pack discounts", body: `Hold more ${T}, pay less per pack: up to 12% off at the Vault Keeper tier.`, icon: "tag" },
  { title: "Staking boost", body: `${T} stakers earn up to 1.5× the base APY on every card they stake.`, icon: "zap" },
  { title: "Set governance", body: `Holders vote on the next set, its elements and which tiers it drops into.`, icon: "vote" },
];

export const FAQ = [
  { q: "Is this live? Can I lose money here?", a: `Not yet. Before launch everything runs in demo mode with demo credits in your browser: no wallet, no chain, no real money. At launch packs open on Solana and ${T} goes live.` },
  { q: "How do I know a pull is fair?", a: "Before you open, you see the SHA-256 hash of the server seed. Each pull uses HMAC-SHA256(server seed, client seed:nonce). Rotate your seed to reveal the old server seed, then recompute any pull on the Provably fair page. You can change your client seed at any time." },
  { q: "What is a card's vault value?", a: `Every card is backed by a value set at the moment you pull it: a multiple of the pack price inside the published band for its rarity. It is what the instant buyback pays from (${BB}), what staking yield is measured against, and the reference price on the market.` },
  { q: "Why are the cards graded?", a: "Grade is part of the draw. Every card lands between VG 7 (Excellent) and VG 10 (Gem Mint), printed on its slab and its certificate ID." },
  { q: "What does staking a card do?", a: `A staked card earns yield by rarity, from 4% APY on Commons to 40% on Legendaries, with lock boosts up to 1.6× and an extra 10% for Vault Pass holders. Rewards are paid in ${T} at launch.` },
  { q: `What does holding ${T} get me?`, a: "A share of pack revenue every week, pack discounts by holder tier, a staking boost and a vote on new sets. The Holder rewards page has a calculator with your own assumptions." },
  { q: "Are these cards from an existing game?", a: "No. All 60 cards, the three sets and every piece of art are original to LOOTVAULT." },
];

export interface Quest {
  id: string;
  title: string;
  reward: number;
  xp: number;
  goal: number;
  stat: "opened" | "keptRarePlus" | "staked" | "sold" | "listed" | "verified" | "highTier" | "passes" | "setBest" | "bought";
  to: string;
}
export const QUESTS: Quest[] = [
  { id: "q-first", title: "Open your first pack", reward: 5, xp: 50, goal: 1, stat: "opened", to: "/open" },
  { id: "q-five", title: "Open 5 packs", reward: 15, xp: 120, goal: 5, stat: "opened", to: "/open" },
  { id: "q-rare", title: "Keep a Rare or better", reward: 20, xp: 150, goal: 1, stat: "keptRarePlus", to: "/open" },
  { id: "q-stake", title: "Stake a card", reward: 10, xp: 80, goal: 1, stat: "staked", to: "/stake" },
  { id: "q-sell", title: "Sell a card back", reward: 5, xp: 40, goal: 1, stat: "sold", to: "/collection" },
  { id: "q-list", title: "List a card on the market", reward: 5, xp: 40, goal: 1, stat: "listed", to: "/trade" },
  { id: "q-buy", title: "Buy a card on the market", reward: 10, xp: 60, goal: 1, stat: "bought", to: "/trade" },
  { id: "q-fair", title: "Verify a pull", reward: 10, xp: 80, goal: 1, stat: "verified", to: "/fair" },
  { id: "q-set", title: "Collect 5 cards of one set", reward: 25, xp: 200, goal: 5, stat: "setBest", to: "/collection" },
  { id: "q-high", title: "Open a Diamond or Mythic pack", reward: 50, xp: 300, goal: 1, stat: "highTier", to: "/packs" },
  { id: "q-pass", title: "Mint a Vault Pass", reward: 25, xp: 150, goal: 1, stat: "passes", to: "/mint" },
];

export const LEVELS = [0, 100, 250, 450, 700, 1000, 1400];
