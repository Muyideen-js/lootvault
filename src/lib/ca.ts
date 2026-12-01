import { CONFIG } from "../config";

/**
 * Contract address. Comes ONLY from config in production.
 * In `npm run dev` you can preview the launched state with ?previewCA=<address>.
 */
export function getCA(): string {
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const p = new URLSearchParams(window.location.search).get("previewCA");
    if (p) return p;
  }
  return CONFIG.TOKEN_CA.trim();
}

export function tokenLinks(ca: string) {
  return {
    pumpFun: CONFIG.pumpFunUrl || `https://pump.fun/coin/${ca}`,
    dexScreener: CONFIG.dexScreenerUrl || `https://dexscreener.com/solana/${ca}`,
    solscan: `https://solscan.io/token/${ca}`,
  };
}
