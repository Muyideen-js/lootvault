/**
 * GET /api/rate → { hypePerUnit: number | null }
 *
 * How many HYPE one unit of the pool's settlement asset is worth at the
 * market, so pool values can be shown in HYPE. Cached for a minute so a
 * page of visitors makes one upstream call. Null if the price cannot be
 * read; the UI then shows "…" rather than a guess.
 */
import { NextResponse } from "next/server";

const URL = "https://api.coingecko.com/api/v3/simple/price?ids=solana,hyperliquid&vs_currencies=usd";

export async function GET() {
  try {
    const res = await fetch(URL, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5_000) });
    if (res.ok) {
      const j = (await res.json()) as { solana?: { usd?: number }; hyperliquid?: { usd?: number } };
      const a = j.solana?.usd;
      const h = j.hyperliquid?.usd;
      if (a && h && a > 0 && h > 0) {
        return NextResponse.json({ hypePerUnit: a / h }, { headers: { "cache-control": "public, max-age=60" } });
      }
    }
  } catch {
    /* fall through */
  }
  return NextResponse.json({ hypePerUnit: null }, { headers: { "cache-control": "public, max-age=30" } });
}
