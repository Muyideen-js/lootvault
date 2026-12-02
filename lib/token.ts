/**
 * The $LOOT token: one place to edit per launch.
 *
 *  - TOKEN_CA: paste the contract address after launch. Empty => every CA
 *    spot reads "CA: Coming soon".
 *  - chain: "elysium" | "bnb" | "solana". Name, gas token and every CA
 *    link follow it.
 *  - links.*: optional overrides; empty => built from TOKEN_CA.
 *
 * The figures are launch parameters, placeholders until launch. Separate
 * from the storefront, which runs on Solana devnet until launch.
 */

export type ChainKey = "solana" | "bnb" | "elysium";

export const TOKEN = {
  ticker: "LOOT",
  TOKEN_CA: "",
  chain: "elysium" as ChainKey,
  links: { launchpad: "", explorer: "", chart: "" },
  x: "https://x.com/",
  totalSupply: 1_000_000_000,
  launchType: "Fair launch",
  teamAllocation: "0%",
  buySellTax: "0% / 0%",
  allocation: [{ label: "Fair launch", pct: 100 }],
  feeSplit: [
    { label: "Buyback & burn", pct: 50 },
    { label: "Holder rewards", pct: 30 },
    { label: "Treasury", pct: 20 },
  ],
};

interface Chain {
  name: string;
  gas: string;
  launchpad?: { name: string; url: (ca: string) => string };
  explorer: { name: string; url: (ca: string) => string };
  chart: { name: string; url: (ca: string) => string };
}

/* Elysium has no public mainnet block explorer yet: its token page on GMGN
   stands in. Check the link once the token is live. */
const CHAINS: Record<ChainKey, Chain> = {
  solana: {
    name: "Solana",
    gas: "SOL",
    launchpad: { name: "pump.fun", url: (ca) => `https://pump.fun/coin/${ca}` },
    explorer: { name: "Solscan", url: (ca) => `https://solscan.io/token/${ca}` },
    chart: { name: "DexScreener", url: (ca) => `https://dexscreener.com/solana/${ca}` },
  },
  bnb: {
    name: "BNB Chain",
    gas: "BNB",
    launchpad: { name: "four.meme", url: (ca) => `https://four.meme/token/${ca}` },
    explorer: { name: "BscScan", url: (ca) => `https://bscscan.com/token/${ca}` },
    chart: { name: "DexScreener", url: (ca) => `https://dexscreener.com/bsc/${ca}` },
  },
  elysium: {
    name: "Elysium",
    gas: "HYPE",
    explorer: { name: "GMGN", url: (ca) => `https://gmgn.ai/elysium/token/${ca}` },
    chart: { name: "GMGN chart", url: (ca) => `https://gmgn.ai/elysium/token/${ca}` },
  },
};

export const TOKEN_CHAIN = CHAINS[TOKEN.chain];

/** The CA's outbound links for this chain, overrides first, duplicates dropped. */
export function tokenLinks(ca: string): { name: string; href: string }[] {
  const o = TOKEN.links;
  const c = TOKEN_CHAIN;
  const all = [
    c.launchpad && { name: c.launchpad.name, href: o.launchpad || c.launchpad.url(ca) },
    { name: c.chart.name, href: o.chart || c.chart.url(ca) },
    { name: c.explorer.name, href: o.explorer || c.explorer.url(ca) },
  ].filter(Boolean) as { name: string; href: string }[];
  return all.filter((l, i) => all.findIndex((m) => m.href === l.href) === i);
}

export const shortCA = (ca: string) => `${ca.slice(0, 4)}…${ca.slice(-4)}`;
