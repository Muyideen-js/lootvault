/** Deterministic PRNG so mock data is stable between reloads. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const pick = <T,>(arr: readonly T[], r: () => number = Math.random) => arr[Math.floor(r() * arr.length)];
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Random walk of n points that ends exactly at `end`. */
export function walk(seed: number, n: number, start: number, end: number, vol: number, lo = -Infinity, hi = Infinity) {
  const r = rng(seed);
  const raw: number[] = [start];
  for (let i = 1; i < n; i++) raw.push(raw[i - 1] + (r() - 0.5) * 2 * vol);
  const drift = end - raw[n - 1];
  return raw.map((v, i) => clamp(v + (drift * i) / (n - 1), lo, hi));
}

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
export const base58 = (r: () => number, len = 44) => Array.from({ length: len }, () => B58[Math.floor(r() * 58)]).join("");
/** Short wallet label like 7xKp…3fQa. */
export const walletOf = (r: () => number) => {
  const s = base58(r, 8);
  return `${s.slice(0, 4)}…${s.slice(4)}`;
};
