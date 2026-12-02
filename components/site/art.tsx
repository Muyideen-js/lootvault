/**
 * LootVault's own artwork for the marketing pages: foil packs, graded slabs
 * and collection tiles. All original (generated for LootVault or drawn
 * here), so nothing on the site borrows a franchise's art or another
 * project's logo.
 */

import { LogoMark } from "@/components/logo";

/* Sealed packs: blank foils generated for LootVault (some with original
   artwork on the lower half), our label printed over them in HTML so the
   type stays sharp and ours. ink is the label colour on that foil. */
const PACK_TONES = {
  black: { src: "/art/pack-black.webp", ratio: 0.53, ink: "#ffffff", sub: "rgba(255,255,255,.6)" },
  gold: { src: "/art/pack-gold.webp", ratio: 0.491, ink: "#2a1800", sub: "rgba(42,24,0,.65)" },
  pink: { src: "/art/pack-pink.webp", ratio: 0.527, ink: "#2a1030", sub: "rgba(42,16,48,.65)" },
  silver: { src: "/art/pack-silver.webp", ratio: 0.469, ink: "#10161c", sub: "rgba(16,22,28,.65)" },
  cream: { src: "/art/pack-cream.webp", ratio: 0.502, ink: "#1a150c", sub: "rgba(26,21,12,.65)" },
} as const;
export type PackTone = keyof typeof PACK_TONES;

/** A sealed foil pack with the LootVault mark and a two-line label.
 *  `width` sets the footprint the old drawn pack had; the photo keeps
 *  that height and its own proportions. */
export function Pack({ label = "NFT\nPack", tone = "black", width = 110 }: { label?: string; tone?: PackTone; width?: number }) {
  const t = PACK_TONES[tone];
  const h = Math.round((width * 180) / 112);
  const w = Math.round(h * t.ratio);
  const [l1, l2] = label.split("\n");
  const big = Math.round(w * 0.2);
  return (
    <div className="relative select-none" style={{ width: w, height: h }} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={t.src} alt="" width={w} height={h} draggable={false} className="absolute inset-0 h-full w-full" />
      <span className="absolute flex items-center" style={{ left: w * 0.13, top: h * 0.12, gap: w * 0.03, color: t.ink, fontSize: Math.max(7, w * 0.085), fontWeight: 600, letterSpacing: "-0.02em" }}>
        <LogoMark size={Math.max(8, w * 0.1)} />
        LootVault
      </span>
      <span
        className="absolute leading-[0.92]"
        style={{ left: w * 0.13, top: tone === "black" ? h * 0.56 : h * 0.2, color: t.ink, fontSize: big, fontWeight: 700, letterSpacing: "-0.05em", textShadow: tone === "black" ? "none" : "0 1px 0 rgba(255,255,255,.25)" }}
      >
        {l1}
        {l2 && <br />}
        {l2}
      </span>
      <span className="absolute font-mono" style={{ left: w * 0.13, bottom: h * 0.12, color: t.sub, fontSize: Math.max(5, w * 0.05), fontWeight: 700, letterSpacing: "0.08em" }}>
        PROVABLE · VRF
      </span>
    </div>
  );
}

/* Graded slabs: original fantasy cards (no franchise art), generated for
   LootVault and cut out of their studio background. Picked by hue so a
   caller's colour intent still lands on the matching card. */
const SLAB_ART = [
  { hue: 30, src: "/art/slab-fox.webp" },
  { hue: 120, src: "/art/slab-stag.webp" },
  { hue: 200, src: "/art/slab-turtle.webp" },
  { hue: 280, src: "/art/slab-dragon.webp" },
];
const hueGap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

/** A graded card slab. */
export function Slab({ hue = 30, width = 80 }: { hue?: number; grade?: string; width?: number }) {
  const art = SLAB_ART.reduce((best, a) => (hueGap(a.hue, hue) < hueGap(best.hue, hue) ? a : best));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={art.src} alt="" width={width} height={Math.round(width * 1.62)} draggable={false} style={{ width, height: "auto" }} className="select-none" />
  );
}

/** A square collection tile with an abstract glyph. */
export function Tile({ variant = 0, size = 64 }: { variant?: number; size?: number }) {
  const v = variant % 4;
  const pfp = ["/art/pfp-robot.webp", "/art/pfp-alien.webp"][v];
  if (pfp)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={pfp} alt="" width={size} height={size} draggable={false} className="select-none rounded-[3px]" style={{ width: size, height: size }} />
    );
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

