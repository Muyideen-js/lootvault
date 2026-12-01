/**
 * The visitor's demo vault: credits, binder, staking, listings, seeds.
 * Lives in this browser only (localStorage), so a reload keeps the binder.
 * Nothing here touches a chain or real money.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CONFIG } from "../config";
import { CARD_BY_ID, RARITIES, type Rarity } from "../data/cards";
import { TIER_BY_ID, type TierId } from "../data/tiers";
import { certOf, drawFrom, type Draw } from "./gacha";
import { randomHex, sha256Hex } from "./fair";
import { useToast } from "../components/Toast";

export type LockId = "flex" | "d30" | "d90";
export const LOCKS: Record<LockId, { label: string; days: number; boost: number }> = {
  flex: { label: "Flexible", days: 0, boost: 1 },
  d30: { label: "30-day lock", days: 30, boost: 1.25 },
  d90: { label: "90-day lock", days: 90, boost: 1.6 },
};
/** Target APY by rarity (percent), paid in $LOOT at launch. Demo shows the dollar equivalent. */
export const STAKE_APY: Record<Rarity, number> = { common: 4, uncommon: 8, rare: 14, epic: 24, legendary: 40 };
/** Extra yield for Vault Pass holders. */
export const PASS_BOOST = 0.1;
/** Demo clock: one real second counts as one day of staking. */
export const DEMO_DAY_MS = 1000;
export const LIST_FEE = 0.02;

export interface Owned {
  uid: string;
  cardId: string;
  tier: TierId;
  grade: number;
  value: number;
  at: number;
  cert: string;
  source: "pack" | "market" | "starter";
  stake?: { at: number; lock: LockId; claimedAt: number };
  list?: { price: number; at: number };
}

export interface Pending extends Draw {
  uid: string;
  at: number;
  nonce: number;
  serverHash: string;
  clientSeed: string;
}

export type Exit = "keep" | "sell" | "stake";
export interface PullRecord {
  uid: string;
  at: number;
  tier: TierId;
  cardId: string;
  rarity: Rarity;
  grade: number;
  value: number;
  exit?: Exit;
  nonce: number;
  serverHash: string;
  clientSeed: string;
}

interface Seed { server: string; hash: string; client: string; nonce: number }
interface State {
  balance: number;
  binder: Owned[];
  pending: Pending | null;
  history: PullRecord[];
  seed: Seed;
  oldSeeds: Seed[];
  passes: number;
  claimed: string[];
  stats: { opened: number; kept: number; keptRarePlus: number; sold: number; staked: number; listed: number; bought: number; verified: number; highTier: number; spent: number; earned: number };
}

const KEY = "lootvault-demo-v1";
const uid = () => randomHex(6);

function newSeed(client?: string): Seed {
  const server = randomHex(32);
  return { server, hash: sha256Hex(server), client: client ?? randomHex(8), nonce: 0 };
}

function starter(): Owned[] {
  const mk = (cardId: string, tier: TierId, grade: number, mult: number): Owned => ({
    uid: uid(), cardId, tier, grade, value: Math.round(TIER_BY_ID[tier].price * mult * 100) / 100,
    at: Date.now() - 86_400_000, cert: certOf(randomHex(8)), source: "starter",
  });
  return [
    mk("brazier-knight", "gold", 9, 1.6),
    mk("aurora-sylph", "sapphire", 9.5, 0.7),
    mk("riptide-ray", "silver", 8.5, 0.38),
    mk("starless-oracle", "silver", 9, 1.5),
    mk("canopy-stag", "platinum", 8, 0.62),
  ];
}

function fresh(): State {
  return {
    balance: CONFIG.demoStartBalance,
    binder: starter(),
    pending: null,
    history: [],
    seed: newSeed(),
    oldSeeds: [],
    passes: 0,
    claimed: [],
    stats: { opened: 0, kept: 0, keptRarePlus: 0, sold: 0, staked: 0, listed: 0, bought: 0, verified: 0, highTier: 0, spent: 0, earned: 0 },
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s && Array.isArray(s.binder) && s.seed?.server) return { ...fresh(), ...s, stats: { ...fresh().stats, ...s.stats } };
    }
  } catch {
    /* storage blocked: start fresh */
  }
  return fresh();
}

export function rewardOf(o: Owned, passes: number, now: number) {
  if (!o.stake) return 0;
  const card = CARD_BY_ID[o.cardId];
  const apy = (STAKE_APY[card.rarity] / 100) * LOCKS[o.stake.lock].boost * (passes > 0 ? 1 + PASS_BOOST : 1);
  const days = Math.max(0, now - o.stake.claimedAt) / DEMO_DAY_MS;
  return (o.value * apy * days) / 365;
}
export const unlockAt = (o: Owned) => (o.stake ? o.stake.at + LOCKS[o.stake.lock].days * DEMO_DAY_MS : 0);

function useVaultState() {
  const [s, setS] = useState<State>(load);
  const toast = useToast();
  const ref = useRef(s);
  ref.current = s;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, [s]);

  const patch = useCallback((fn: (s: State) => State) => setS((prev) => fn(prev)), []);

  // Listings: a fairly priced listing finds a demo buyer within ~10-30s.
  useEffect(() => {
    const id = setInterval(() => {
      const st = ref.current;
      const now = Date.now();
      const sold = st.binder.filter((o) => o.list && now - o.list.at > 10_000 && o.list.price <= o.value * 1.35 && Math.random() < 0.3);
      if (!sold.length) return;
      const ids = new Set(sold.map((o) => o.uid));
      const gain = sold.reduce((a, o) => a + o.list!.price * (1 - LIST_FEE), 0);
      setS((p) => ({ ...p, balance: p.balance + gain, binder: p.binder.filter((o) => !ids.has(o.uid)), stats: { ...p.stats, earned: p.stats.earned + gain } }));
      sold.forEach((o) => toast(`Sold ${CARD_BY_ID[o.cardId].name} for $${o.list!.price.toFixed(2)}`));
    }, 3000);
    return () => clearInterval(id);
  }, [toast]);

  const open = useCallback((tier: TierId): Pending | string => {
    const st = ref.current;
    const price = TIER_BY_ID[tier].price;
    if (st.pending) return "Settle your last pull first.";
    if (st.balance < price) return "Not enough demo credits. Top up below.";
    const nonce = st.seed.nonce + 1;
    const d = drawFrom(tier, st.seed.server, st.seed.client, nonce);
    const p: Pending = { ...d, uid: uid(), at: Date.now(), nonce, serverHash: st.seed.hash, clientSeed: st.seed.client };
    const rec: PullRecord = { uid: p.uid, at: p.at, tier, cardId: d.card.id, rarity: d.rarity, grade: d.grade, value: d.value, nonce, serverHash: p.serverHash, clientSeed: p.clientSeed };
    const s2: State = {
      ...st,
      balance: st.balance - price,
      pending: p,
      seed: { ...st.seed, nonce },
      history: [rec, ...st.history].slice(0, 60),
      stats: { ...st.stats, opened: st.stats.opened + 1, spent: st.stats.spent + price, highTier: st.stats.highTier + (tier === "diamond" || tier === "mythic" ? 1 : 0) },
    };
    ref.current = s2;
    setS(s2);
    return p;
  }, []);

  const settle = useCallback(
    (exit: Exit) =>
      patch((st) => {
        const p = st.pending;
        if (!p) return st;
        const owned: Owned = { uid: p.uid, cardId: p.card.id, tier: p.tier, grade: p.grade, value: p.value, at: Date.now(), cert: certOf(p.digest), source: "pack" };
        const rarePlus = RARITIES.indexOf(p.rarity) >= 2;
        const history = st.history.map((h) => (h.uid === p.uid ? { ...h, exit } : h));
        if (exit === "sell") {
          const pay = p.value * CONFIG.buybackRate;
          return { ...st, pending: null, history, balance: st.balance + pay, stats: { ...st.stats, sold: st.stats.sold + 1, earned: st.stats.earned + pay } };
        }
        const o = exit === "stake" ? { ...owned, stake: { at: Date.now(), lock: "flex" as LockId, claimedAt: Date.now() } } : owned;
        return {
          ...st, pending: null, history, binder: [o, ...st.binder],
          stats: { ...st.stats, kept: st.stats.kept + 1, keptRarePlus: st.stats.keptRarePlus + (rarePlus ? 1 : 0), staked: st.stats.staked + (exit === "stake" ? 1 : 0) },
        };
      }),
    [patch],
  );

  const sellCard = useCallback(
    (id: string) =>
      patch((st) => {
        const o = st.binder.find((x) => x.uid === id);
        if (!o || o.stake) return st;
        const pay = o.value * CONFIG.buybackRate;
        return { ...st, balance: st.balance + pay, binder: st.binder.filter((x) => x.uid !== id), stats: { ...st.stats, sold: st.stats.sold + 1, earned: st.stats.earned + pay } };
      }),
    [patch],
  );

  const stake = useCallback(
    (id: string, lock: LockId) =>
      patch((st) => ({
        ...st,
        binder: st.binder.map((o) => (o.uid === id ? { ...o, list: undefined, stake: { at: Date.now(), lock, claimedAt: Date.now() } } : o)),
        stats: { ...st.stats, staked: st.stats.staked + 1 },
      })),
    [patch],
  );

  const unstake = useCallback(
    (id: string) =>
      patch((st) => {
        const o = st.binder.find((x) => x.uid === id);
        if (!o?.stake || Date.now() < unlockAt(o)) return st;
        const r = rewardOf(o, st.passes, Date.now());
        return { ...st, balance: st.balance + r, binder: st.binder.map((x) => (x.uid === id ? { ...x, stake: undefined } : x)), stats: { ...st.stats, earned: st.stats.earned + r } };
      }),
    [patch],
  );

  const claimAll = useCallback(() => {
    const now = Date.now();
    let total = 0;
    patch((st) => {
      total = st.binder.reduce((a, o) => a + rewardOf(o, st.passes, now), 0);
      return {
        ...st,
        balance: st.balance + total,
        binder: st.binder.map((o) => (o.stake ? { ...o, stake: { ...o.stake, claimedAt: now } } : o)),
        stats: { ...st.stats, earned: st.stats.earned + total },
      };
    });
  }, [patch]);

  const list = useCallback(
    (id: string, price: number) =>
      patch((st) => ({
        ...st,
        binder: st.binder.map((o) => (o.uid === id && !o.stake ? { ...o, list: { price, at: Date.now() } } : o)),
        stats: { ...st.stats, listed: st.stats.listed + 1 },
      })),
    [patch],
  );
  const unlist = useCallback((id: string) => patch((st) => ({ ...st, binder: st.binder.map((o) => (o.uid === id ? { ...o, list: undefined } : o)) })), [patch]);

  const buy = useCallback((o: Omit<Owned, "uid" | "at" | "source">, price: number): boolean => {
    if (ref.current.balance < price) return false;
    patch((st) => ({
      ...st,
      balance: st.balance - price,
      binder: [{ ...o, uid: uid(), at: Date.now(), source: "market" }, ...st.binder],
      stats: { ...st.stats, bought: st.stats.bought + 1, spent: st.stats.spent + price },
    }));
    return true;
  }, [patch]);

  const topUp = useCallback(() => patch((st) => ({ ...st, balance: st.balance + 1000 })), [patch]);
  const mintPass = useCallback((n: number) => patch((st) => ({ ...st, passes: st.passes + n })), [patch]);
  const claimQuest = useCallback(
    (id: string, reward: number) => patch((st) => (st.claimed.includes(id) ? st : { ...st, claimed: [...st.claimed, id], balance: st.balance + reward })),
    [patch],
  );
  const markVerified = useCallback(() => patch((st) => ({ ...st, stats: { ...st.stats, verified: st.stats.verified + 1 } })), [patch]);
  const setClientSeed = useCallback((client: string) => patch((st) => ({ ...st, oldSeeds: [st.seed, ...st.oldSeeds].slice(0, 10), seed: newSeed(client) })), [patch]);
  const rotateSeed = useCallback(() => patch((st) => ({ ...st, oldSeeds: [st.seed, ...st.oldSeeds].slice(0, 10), seed: newSeed(st.seed.client) })), [patch]);
  const reset = useCallback(() => setS(fresh()), []);

  return useMemo(
    () => ({ ...s, open, settle, sellCard, stake, unstake, claimAll, list, unlist, buy, topUp, mintPass, claimQuest, markVerified, setClientSeed, rotateSeed, reset }),
    [s, open, settle, sellCard, stake, unstake, claimAll, list, unlist, buy, topUp, mintPass, claimQuest, markVerified, setClientSeed, rotateSeed, reset],
  );
}

type Vault = ReturnType<typeof useVaultState>;
const VaultCtx = createContext<Vault | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const v = useVaultState();
  return <VaultCtx.Provider value={v}>{children}</VaultCtx.Provider>;
}

export function useVault() {
  const v = useContext(VaultCtx);
  if (!v) throw new Error("useVault outside VaultProvider");
  return v;
}
