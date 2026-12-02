"use client";

/**
 * Elysium: the chain LootVault and $LOOT live on. Three things the site
 * needs from it before launch:
 *
 *  - the wallet: any EVM wallet (MetaMask, Rabby, OKX…) through
 *    window.ethereum, switched to, or added as, Elysium mainnet;
 *  - the unit: every value is shown in HYPE, Elysium's gas token;
 *  - the rate: card values and pool prices are converted to HYPE at the
 *    live market rate (/api/rate), so the numbers are real equivalents,
 *    not relabelled ones.
 *
 * Paid pulls open when the Elysium pack contract ships; until then
 * PAID_PULLS_LIVE stays false and the free pull is the way in.
 */

import { useEffect, useSyncExternalStore } from "react";

export const ELYSIUM = {
  chainId: 99901,
  hex: "0x1863d",
  name: "Elysium",
  rpc: "https://rpc.elysium.kinetiq.xyz",
  unit: "HYPE",
} as const;

export const UNIT = ELYSIUM.unit;

/** Paid pulls go live with the Elysium pack contract. */
export const PAID_PULLS_LIVE = false;

/* ---------- wallet ---------- */

interface Eip1193 {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?(event: string, cb: (...a: unknown[]) => void): void;
}

function provider(): Eip1193 | null {
  return typeof window === "undefined" ? null : ((window as unknown as { ethereum?: Eip1193 }).ethereum ?? null);
}

const FORGET = "lootvault.walletForgotten";
let account: string | null = null;
const listeners = new Set<() => void>();
const set = (a: string | null) => {
  account = a;
  listeners.forEach((l) => l());
};

export function useEvmAccount(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => account,
    () => null,
  );
}

async function onElysium(p: Eip1193) {
  try {
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: ELYSIUM.hex }] });
  } catch (e) {
    // 4902: the wallet does not know Elysium yet, so add it (which also switches).
    if ((e as { code?: number })?.code !== 4902) throw e;
    await p.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ELYSIUM.hex,
          chainName: "Elysium",
          nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
          rpcUrls: [ELYSIUM.rpc],
        },
      ],
    });
  }
}

export async function connectEvm(): Promise<void> {
  const p = provider();
  if (!p) throw new Error("No EVM wallet");
  const accounts = (await p.request({ method: "eth_requestAccounts" })) as string[];
  await onElysium(p);
  localStorage.removeItem(FORGET);
  set(accounts[0] ?? null);
}

export function disconnectEvm() {
  localStorage.setItem(FORGET, "1");
  set(null);
}

/** Pick up the account a wallet already trusts this site with, without a prompt. */
export function useRestoreEvm() {
  useEffect(() => {
    const p = provider();
    if (!p) return;
    p.on?.("accountsChanged", (a) => set(((a as string[]) ?? [])[0] ?? null));
    if (localStorage.getItem(FORGET)) return;
    void (p.request({ method: "eth_accounts" }) as Promise<string[]>).then((a) => set(a[0] ?? null)).catch(() => {});
  }, []);
}

export function friendlyEvmError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/No EVM wallet/i.test(msg)) return "No wallet found in this browser. Install MetaMask or Rabby, or open this page in a wallet's browser.";
  if (/rejected|denied|declined|4001/i.test(msg) || (e as { code?: number })?.code === 4001) return "You closed the wallet prompt.";
  return msg;
}

/* ---------- HYPE values ---------- */

let rate: number | null = null; // HYPE per 1 unit of the pool's settlement asset
let asked = false;
const rateListeners = new Set<() => void>();

function loadRate() {
  if (asked) return;
  asked = true;
  void fetch("/api/rate")
    .then((r) => r.json())
    .then((j: { hypePerUnit: number | null }) => {
      rate = j.hypePerUnit;
      rateListeners.forEach((l) => l());
    })
    .catch(() => {});
}

/**
 * A formatter for pool values: hype(0.02) → "0.022 HYPE". The pool's
 * numbers are converted at the live rate; until the rate arrives (or if
 * it cannot be read) the figure shows "…".
 */
export function useHype(): (amount: number | string, digits?: number) => string {
  const r = useSyncExternalStore(
    (l) => {
      rateListeners.add(l);
      loadRate();
      return () => rateListeners.delete(l);
    },
    () => rate,
    () => null,
  );
  return (amount, digits) => {
    const n = typeof amount === "string" ? Number(amount) : amount;
    if (r === null || !Number.isFinite(n)) return `… ${UNIT}`;
    const v = n * r;
    const d = digits ?? (v >= 100 ? 0 : v >= 1 ? 2 : v >= 0.01 ? 3 : 4);
    return `${v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })} ${UNIT}`;
  };
}
