/**
 * LootVault's own artwork for the marketing pages: foil packs, graded slabs
 * and collection tiles. All drawn here, so nothing on the site borrows a
 * franchise's art or another project's logo.
 */

import { useId } from "react";

const PACK_TONES = {
  black: { a: "#2a2a2a", b: "#050505", ink: "#ffffff", sheen: 0.18 },
  pink: { a: "#f4d6e3", b: "#c9a2c9", ink: "#1a1020", sheen: 0.35 },
  gold: { a: "#ffe08a", b: "#e0a21f", ink: "#2a1800", sheen: 0.35 },
  silver: { a: "#e8ebef", b: "#9aa3ad", ink: "#14171a", sheen: 0.35 },
  cream: { a: "#f6efe0", b: "#d9ccb0", ink: "#1a150c", sheen: 0.3 },
} as const;
export type PackTone = keyof typeof PACK_TONES;

/** A crimped foil pack with the LootVault mark and a two-line label. */
export function Pack({ label = "NFT\nPack", tone = "black", width = 110 }: { label?: string; tone?: PackTone; width?: number }) {
  const id = useId().replace(/:/g, "");
  const t = PACK_TONES[tone];
  const [l1, l2] = label.split("\n");
  const crimp = (y: number, d: 1 | -1) => Array.from({ length: 13 }, (_, i) => `${8 + i * 8},${y + (i % 2 ? 5 * d : 0)}`).join(" ");
  return (
    <svg viewBox="0 0 112 180" width={width} style={{ height: "auto" }} aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={t.b} />
          <stop offset=".45" stopColor={t.a} />
          <stop offset="1" stopColor={t.b} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity={t.sheen} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${crimp(6, -1)} 104,6 104,174 ${crimp(174, 1).split(" ").reverse().join(" ")} 8,174`} fill={`url(#${id}b)`} />
      <rect x="8" y="6" width="96" height="168" fill={`url(#${id}s)`} />
      <rect x="8" y="14" width="96" height="1.5" fill={t.ink} opacity=".15" />
      <rect x="8" y="164" width="96" height="1.5" fill={t.ink} opacity=".15" />
      <g transform="translate(14 22)">
        <svg width="14" height="14" viewBox="0 0 40 40">
          <path d="M6 17c0-6 6-10 14-10s14 4 14 10z" fill="#ff8700" />
          <rect x="6" y="18.5" width="28" height="15" rx="2.5" fill="#ff8700" />
        </svg>
        <text x="17" y="11" fontFamily="var(--font-sans), Arial, sans-serif" fontWeight="600" fontSize="9" fill={t.ink}>
          LootVault
        </text>
      </g>
      <text x="14" y="118" fontFamily="var(--font-sans), Arial, sans-serif" fontWeight="700" fontSize="23" letterSpacing="-1" fill={t.ink}>
        {l1}
      </text>
      {l2 && (
        <text x="14" y="140" fontFamily="var(--font-sans), Arial, sans-serif" fontWeight="700" fontSize="23" letterSpacing="-1" fill={t.ink}>
          {l2}
        </text>
      )}
      <text x="14" y="156" fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="7" letterSpacing="1" fill={t.ink} opacity=".7">
        PROVABLE · VRF
      </text>
    </svg>
  );
}

/** A graded card slab: label strip with a grade, then generated card art. */
export function Slab({ hue = 30, grade = "10", width = 80 }: { hue?: number; grade?: string; width?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 90 140" width={width} style={{ height: "auto" }} aria-hidden>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 85% 62%)`} />
          <stop offset="1" stopColor={`hsl(${(hue + 60) % 360} 70% 30%)`} />
        </linearGradient>
        <radialGradient id={`${id}g`} cx=".5" cy=".45" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="1" y="1" width="88" height="138" rx="5" fill="#cfd4d9" stroke="#8b939b" />
      <rect x="5" y="5" width="80" height="22" rx="2" fill="#f2f3f5" />
      <rect x="5" y="5" width="80" height="5" fill="#c2342b" />
      <rect x="9" y="14" width="40" height="3" rx="1" fill="#555" />
      <rect x="9" y="20" width="28" height="3" rx="1" fill="#999" />
      <text x="80" y="24" textAnchor="end" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="11" fill="#222">
        {grade}
      </text>
      <rect x="8" y="31" width="74" height="104" rx="3" fill="#e9c94a" />
      <rect x="11" y="34" width="68" height="98" rx="2" fill={`url(#${id}c)`} />
      <rect x="15" y="40" width="60" height="44" rx="2" fill="#0b0b0b" opacity=".25" />
      <circle cx="45" cy="62" r="16" fill={`url(#${id}g)`} />
      <path d="M45 50 53 62 45 74 37 62z" fill="#fff" opacity=".9" />
      <rect x="15" y="92" width="60" height="4" rx="2" fill="#fff" opacity=".7" />
      <rect x="15" y="100" width="46" height="3" rx="1.5" fill="#fff" opacity=".5" />
      <rect x="15" y="107" width="52" height="3" rx="1.5" fill="#fff" opacity=".5" />
      <path d="M2 2 L40 2 L2 60z" fill="#fff" opacity=".12" />
    </svg>
  );
}

/** A square collection tile with an abstract glyph. */
export function Tile({ variant = 0, size = 64 }: { variant?: number; size?: number }) {
  const v = variant % 4;
  const bg = ["#f3f1ea", "#0b0b0b", "#111111", "#ff8700"][v];
  const fg = ["#111", "#5ee2b0", "#fff", "#120800"][v];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <rect width="64" height="64" rx="3" fill={bg} />
      {v === 0 && <text x="32" y="44" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="900" fontSize="34" fill={fg}>Lv</text>}
      {v === 1 && (
        <g fill="none" stroke={fg} strokeWidth="4" strokeLinecap="round">
          <path d="M14 40c6-14 12-14 18 0s12 14 18 0" />
          <circle cx="32" cy="22" r="6" />
        </g>
      )}
      {v === 2 && (
        <g fill={fg}>
          <path d="M18 18 32 12 46 18 44 40 32 52 20 40z" />
          <circle cx="26" cy="30" r="4" fill={bg} />
          <circle cx="38" cy="30" r="4" fill={bg} />
          <path d="M28 42h8" stroke={bg} strokeWidth="2.5" />
        </g>
      )}
      {v === 3 && (
        <g transform="translate(10 10) scale(1.1)">
          <LogoMarkInline />
        </g>
      )}
    </svg>
  );
}

function LogoMarkInline() {
  return (
    <g>
      <path d="M6 17c0-6 6-10 14-10s14 4 14 10z" fill="#120800" />
      <rect x="6" y="18.5" width="28" height="15" rx="2.5" fill="#120800" />
      <rect x="16.5" y="15" width="7" height="9" rx="1.8" fill="#ff8700" />
    </g>
  );
}

