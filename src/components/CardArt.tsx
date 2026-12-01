import { memo, useRef, type CSSProperties, type PointerEvent } from "react";
import { CARD_BY_ID, ELEMENTS, RARITY_META, SETS, type Card } from "../data/cards";
import { TIER_BY_ID, type TierId } from "../data/tiers";
import { hashStr, rng } from "../lib/random";

/* ── Original procedural card art ──────────────────────────────
   Each card is an SVG (320×444) built from its element palette, one of
   six emblem motifs and a seeded star field. Rendered once to a data URL
   and cached, so binders and the reel stay cheap. */

const CX = 160;
const CY = 170;

function star(cx: number, cy: number, n: number, ro: number, ri: number, rot = -90) {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function motif(m: number, a: string, b: string, c: string) {
  switch (m) {
    case 0: // crystal cluster
      return `
        <polygon points="112,${CY + 10} 128,${CY - 34} 144,${CY + 10} 128,${CY + 70}" fill="${a}" opacity=".7"/>
        <polygon points="176,${CY + 10} 192,${CY - 34} 208,${CY + 10} 192,${CY + 70}" fill="${a}" opacity=".7"/>
        <polygon points="${CX},${CY - 78} ${CX + 34},${CY} ${CX},${CY + 80} ${CX - 34},${CY}" fill="url(#gm)"/>
        <polygon points="${CX},${CY - 78} ${CX + 34},${CY} ${CX},${CY + 4}" fill="${c}" opacity=".55"/>
        <polygon points="${CX},${CY + 4} ${CX - 34},${CY} ${CX},${CY + 80}" fill="${b}" opacity=".35"/>`;
    case 1: // orb and rings
      return `
        <ellipse cx="${CX}" cy="${CY}" rx="98" ry="22" fill="none" stroke="${c}" stroke-width="2" opacity=".5" transform="rotate(-18 ${CX} ${CY})"/>
        <circle cx="${CX}" cy="${CY}" r="56" fill="url(#gr)"/>
        <circle cx="${CX - 18}" cy="${CY - 20}" r="14" fill="#fff" opacity=".35"/>
        <path d="M${CX - 98} ${CY + 30} A98 22 -18 0 0 ${CX + 98} ${CY - 30}" fill="none" stroke="${c}" stroke-width="3" transform="rotate(0)"/>
        <circle cx="236" cy="108" r="10" fill="${c}"/>
        <circle cx="92" cy="232" r="6" fill="${a}"/>`;
    case 2: // flame / leaf
      return `
        <path d="M${CX} ${CY + 82} C 104 ${CY + 40}, 108 ${CY - 10}, 122 ${CY - 40} C 128 ${CY - 6}, 140 ${CY + 10}, ${CX} ${CY + 82}Z" fill="${a}" opacity=".6"/>
        <path d="M${CX} ${CY + 82} C 216 ${CY + 40}, 212 ${CY - 10}, 198 ${CY - 40} C 192 ${CY - 6}, 180 ${CY + 10}, ${CX} ${CY + 82}Z" fill="${a}" opacity=".6"/>
        <path d="M${CX} ${CY - 92} C 206 ${CY - 30}, 206 ${CY + 40}, ${CX} ${CY + 84} C 114 ${CY + 40}, 114 ${CY - 30}, ${CX} ${CY - 92}Z" fill="url(#gm)"/>
        <path d="M${CX} ${CY - 30} C 182 ${CY}, 182 ${CY + 40}, ${CX} ${CY + 70} C 138 ${CY + 40}, 138 ${CY}, ${CX} ${CY - 30}Z" fill="${c}" opacity=".85"/>`;
    case 3: // star sigil
      return `
        <g stroke="${c}" stroke-width="2" opacity=".45">${Array.from({ length: 12 }, (_, i) => {
          const an = (i * 30 * Math.PI) / 180;
          return `<line x1="${CX + 66 * Math.cos(an)}" y1="${CY + 66 * Math.sin(an)}" x2="${CX + 104 * Math.cos(an)}" y2="${CY + 104 * Math.sin(an)}"/>`;
        }).join("")}</g>
        <polygon points="${star(CX, CY, 8, 84, 36)}" fill="url(#gm)"/>
        <circle cx="${CX}" cy="${CY}" r="30" fill="${b}" stroke="${c}" stroke-width="3"/>
        <polygon points="${star(CX, CY, 4, 22, 8, -45)}" fill="${c}"/>`;
    case 4: // watching eye
      return `
        <g stroke="${a}" stroke-width="3" stroke-linecap="round" opacity=".7">${Array.from({ length: 9 }, (_, i) => {
          const an = ((200 + i * 17.5) * Math.PI) / 180;
          return `<line x1="${CX + 80 * Math.cos(an)}" y1="${CY + 40 + 80 * Math.sin(an)}" x2="${CX + 100 * Math.cos(an)}" y2="${CY + 40 + 100 * Math.sin(an)}"/>`;
        }).join("")}</g>
        <path d="M88 ${CY} Q${CX} ${CY - 74} 232 ${CY} Q${CX} ${CY + 74} 88 ${CY}Z" fill="${c}" opacity=".92"/>
        <circle cx="${CX}" cy="${CY}" r="34" fill="url(#gr)"/>
        <circle cx="${CX}" cy="${CY}" r="13" fill="${b}"/>
        <circle cx="${CX + 9}" cy="${CY - 10}" r="6" fill="#fff" opacity=".8"/>`;
    default: // wings around a gem
      return `
        <path d="M${CX - 14} ${CY} C 120 ${CY - 70}, 70 ${CY - 80}, 48 ${CY - 60} C 76 ${CY - 40}, 70 ${CY - 10}, 58 ${CY + 6} C 84 ${CY + 2}, 96 ${CY + 20}, 92 ${CY + 40} C 116 ${CY + 24}, 132 ${CY + 20}, ${CX - 14} ${CY}Z" fill="url(#gm)"/>
        <path d="M${CX + 14} ${CY} C 200 ${CY - 70}, 250 ${CY - 80}, 272 ${CY - 60} C 244 ${CY - 40}, 250 ${CY - 10}, 262 ${CY + 6} C 236 ${CY + 2}, 224 ${CY + 20}, 228 ${CY + 40} C 204 ${CY + 24}, 188 ${CY + 20}, ${CX + 14} ${CY}Z" fill="url(#gm)"/>
        <polygon points="${CX},${CY - 40} ${CX + 24},${CY} ${CX},${CY + 48} ${CX - 24},${CY}" fill="${c}"/>
        <polygon points="${CX},${CY - 40} ${CX + 24},${CY} ${CX},${CY + 4}" fill="#fff" opacity=".5"/>`;
  }
}

function wrap(text: string, max: number) {
  const lines: string[] = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if ((cur + " " + w).trim().length > max) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

export function cardSvg(card: Card) {
  const el = ELEMENTS[card.element];
  const rm = RARITY_META[card.rarity];
  const r = rng(hashStr(card.id));
  const set = SETS.find((s) => s.id === card.set)!;
  const stars = Array.from({ length: 22 }, () => `<circle cx="${(26 + r() * 268).toFixed(1)}" cy="${(58 + r() * 160).toFixed(1)}" r="${(0.6 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`).join("");
  const hill = `M22 ${250 + r() * 10} Q ${90 + r() * 40} ${222 + r() * 16} 160 ${244 + r() * 10} T 298 ${236 + r() * 14} V 284 H 22 Z`;
  const gems = ["common", "uncommon", "rare", "epic", "legendary"].indexOf(card.rarity) + 1;
  const font = `font-family="'Bricolage Grotesque','Arial Black',Arial,sans-serif"`;
  const sparkle =
    gems >= 4
      ? Array.from({ length: 6 }, () => `<polygon points="${star(30 + r() * 260, 64 + r() * 200, 4, 6 + r() * 5, 1.6)}" fill="#fff" opacity=".85"/>`).join("")
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 444">
<defs>
  <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rm.color}"/><stop offset=".5" stop-color="${el.b}"/><stop offset="1" stop-color="${rm.color}"/></linearGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${el.b}"/><stop offset="1" stop-color="#0b0712"/></linearGradient>
  <radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${el.a}" stop-opacity=".75"/><stop offset="1" stop-color="${el.a}" stop-opacity="0"/></radialGradient>
  <linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${el.c}"/><stop offset=".55" stop-color="${el.a}"/><stop offset="1" stop-color="${el.b}"/></linearGradient>
  <radialGradient id="gr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${el.c}"/><stop offset=".5" stop-color="${el.a}"/><stop offset="1" stop-color="${el.b}"/></radialGradient>
  <clipPath id="art"><rect x="22" y="54" width="276" height="230" rx="10"/></clipPath>
</defs>
<rect width="320" height="444" rx="18" fill="url(#fr)"/>
<rect x="10" y="10" width="300" height="424" rx="12" fill="#140d20"/>
<text x="24" y="40" ${font} font-size="19" font-weight="800" fill="#fff">${card.name}</text>
<text x="296" y="40" ${font} font-size="15" font-weight="800" fill="${el.a}" text-anchor="end">${card.power}</text>
<g clip-path="url(#art)">
  <rect x="22" y="54" width="276" height="230" fill="url(#bg)"/>
  ${stars}
  <circle cx="${CX}" cy="${CY}" r="120" fill="url(#gl)"/>
  <path d="${hill}" fill="${el.b}" opacity=".9"/>
  ${motif(card.motif, el.a, el.b, el.c)}
  ${sparkle}
</g>
<rect x="22" y="54" width="276" height="230" rx="10" fill="none" stroke="${rm.color}" stroke-opacity=".6" stroke-width="2"/>
<rect x="22" y="294" width="276" height="26" rx="6" fill="#ffffff10"/>
<text x="32" y="312" ${font} font-size="12" font-weight="700" fill="${el.a}">${el.label.toUpperCase()}</text>
<text x="288" y="312" ${font} font-size="12" font-weight="700" fill="${rm.color}" text-anchor="end">${rm.label.toUpperCase()}</text>
<text x="32" y="344" ${font} font-size="13" font-weight="800" fill="#fff">${el.ability}</text>
<text x="32" y="366" font-family="Arial,sans-serif" font-size="12" fill="#c9bfdc">${wrap(el.text, 40)
    .map((l, i) => `<tspan x="32" dy="${i ? 17 : 0}">${l}</tspan>`)
    .join("")}</text>
<text x="24" y="424" font-family="monospace" font-size="11" fill="#9a8db3">${set.id} · ${String(card.no).padStart(3, "0")}/020</text>
<g transform="translate(296 420)">${Array.from({ length: gems }, (_, i) => `<polygon points="${-i * 12},-6 ${-i * 12 + 5},0 ${-i * 12},6 ${-i * 12 - 5},0" fill="${rm.color}"/>`).join("")}</g>
</svg>`;
}

const cache = new Map<string, string>();
export function cardUrl(card: Card) {
  let u = cache.get(card.id);
  if (!u) {
    u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardSvg(card))}`;
    cache.set(card.id, u);
  }
  return u;
}

const FOIL_O: Record<Card["rarity"], number> = { common: 0.1, uncommon: 0.16, rare: 0.28, epic: 0.4, legendary: 0.55 };

/**
 * A card with a holo layer that follows the pointer. The tier is the print
 * finish: it tints the glow around the card.
 */
export const FoilCard = memo(function FoilCard({
  cardId,
  tier,
  width = 220,
  tilt = true,
  sweep = false,
  drift = false,
  className = "",
  style,
}: {
  cardId: string;
  tier?: TierId;
  width?: number | string;
  tilt?: boolean;
  sweep?: boolean;
  /** Idle holo drift. Repaints every frame, so only for a few showcase cards. */
  drift?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const card = CARD_BY_ID[cardId];
  const ref = useRef<HTMLDivElement>(null);
  const t = tier ? TIER_BY_ID[tier] : null;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!tilt || e.pointerType === "touch") return;
    const el = ref.current!;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--fx", `${x * 100}%`);
    el.style.setProperty("--fy", `${y * 100}%`);
    el.style.setProperty("--foil-o", `${Math.min(0.85, FOIL_O[card.rarity] + 0.25)}`);
    el.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 16}deg) rotateX(${(0.5 - y) * 16}deg)`;
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.removeProperty("--foil-o");
  };

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`relative overflow-hidden rounded-[14px] transition-transform duration-200 ease-out ${className}`}
      style={{
        width,
        aspectRatio: "320 / 444",
        boxShadow: t ? `0 0 0 2px ${t.a}88, 0 18px 50px -12px ${t.b}, 0 0 40px -10px ${t.a}` : "0 18px 40px -14px rgba(0,0,0,.7)",
        ["--foil-o" as string]: FOIL_O[card.rarity],
        ...style,
      }}
    >
      <img src={cardUrl(card)} alt={card.name} className="block h-full w-full select-none" draggable={false} />
      <span className={`foil ${drift ? "foil-idle" : ""}`} aria-hidden />
      {sweep && <span aria-hidden className="card-sweep" />}
    </div>
  );
});
