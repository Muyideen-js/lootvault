/**
 * ─────────────────────────────────────────────────────────────
 *  LOOTVAULT: SITE CONFIG (edit this file per launch)
 * ─────────────────────────────────────────────────────────────
 *  • Paste the contract address into TOKEN_CA after launch.
 *    Empty string  => every CA block shows "CA: Coming soon".
 *  • DEMO_MODE true  => packs open with demo credits in the browser
 *    (nothing on-chain, nothing real). false => pull / buy / stake
 *    buttons open the wallet modal instead.
 *  • All numbers here are design placeholders, not on-chain data.
 */
export const CONFIG = {
  brandName: "LOOTVAULT",
  ticker: "LOOT", // shown as $LOOT
  tagline: "Rip foil. Keep the hit or take the buyback.",
  description:
    "LOOTVAULT is a trading-card gacha on Solana. Open foil packs from $10 to $1,000, keep graded cards or sell them back instantly, stake them for yield and share pack revenue as a $LOOT holder.",
  chain: "Solana",

  DEMO_MODE: true,
  /** Demo credits a first-time visitor starts with (DEMO_MODE only). */
  demoStartBalance: 2500,

  TOKEN_CA: "", // empty => "CA: Coming soon"
  pumpFunUrl: "",
  dexScreenerUrl: "",

  /** Public URL of the deployed site (for link previews). On Vercel it is detected automatically. */
  siteUrl: "",

  socials: {
    x: "https://x.com/",
    telegram: "https://t.me/",
  },

  /** Instant buyback: share of a card's vault value paid when you sell it back. */
  buybackRate: 0.9,

  totalSupply: 1_000_000_000,
  launchType: "Fair launch on pump.fun",
  teamAllocation: "0%",
  buySellTax: "0% / 0%",

  allocation: [{ label: "Fair launch (pump.fun)", pct: 100 }],
  /** How the protocol's pack margin is split on every pack opened. */
  feeSplit: [
    { label: "$LOOT holder rewards", pct: 40 },
    { label: "Card stakers", pct: 25 },
    { label: "Buyback & burn $LOOT", pct: 25 },
    { label: "Treasury", pct: 10 },
  ],

  colors: {
    bg: "#0B0712",
    surface: "#171022",
    primary: "#FFB800",
    accent: "#B14CFF",
    text: "#F4EEFF",
    muted: "#9A8DB3",
  },
};

export type Config = typeof CONFIG;
