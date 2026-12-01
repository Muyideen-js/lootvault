import { memo, type CSSProperties } from "react";
import { TIER_BY_ID, type TierId } from "../data/tiers";

/** Crimped foil pack, original art. One per tier; the holo layer is CSS. */
export const PackArt = memo(function PackArt({
  tier,
  className = "",
  style,
  foil = true,
  drift = false,
}: {
  tier: TierId;
  className?: string;
  style?: CSSProperties;
  foil?: boolean;
  /** Idle holo drift; repaints every frame, so only on showcase packs. */
  drift?: boolean;
}) {
  const t = TIER_BY_ID[tier];
  const id = `pk-${tier}`;
  const crimp = (y: number, dir: 1 | -1) =>
    Array.from({ length: 21 }, (_, i) => `${10 + i * 9},${y + (i % 2 ? 7 * dir : 0)}`).join(" ");
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: "200 / 300", ...style }}>
      <svg viewBox="0 0 200 300" className="h-full w-full" role="img" aria-label={`${t.name} pack`}>
        <defs>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={t.a} />
            <stop offset=".55" stopColor={t.b} />
            <stop offset="1" stopColor={t.a} />
          </linearGradient>
          <linearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0B0712" stopOpacity=".85" />
            <stop offset="1" stopColor="#0B0712" stopOpacity=".6" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx=".5" cy=".42" r=".5">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-clip`}>
            <polygon points={`${crimp(8, 1)} 190,292 ${crimp(292, -1).split(" ").reverse().join(" ")}`} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-clip)`}>
          <rect width="200" height="300" fill={`url(#${id}-body)`} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-120 + i * 46} y="-20" width="14" height="360" fill="#fff" opacity=".08" transform="rotate(24 100 150)" />
          ))}
          <rect y="0" width="200" height="46" fill={`url(#${id}-band)`} />
          <rect y="262" width="200" height="38" fill={`url(#${id}-band)`} />
          <circle cx="100" cy="128" r="80" fill={`url(#${id}-glow)`} />
          {/* vault dial */}
          <g transform="translate(100 128)">
            <circle r="46" fill="#0B0712" opacity=".35" />
            <circle r="46" fill="none" stroke={t.ink} strokeOpacity=".75" strokeWidth="4" />
            <circle r="30" fill="none" stroke={t.ink} strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 5" />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <circle key={i} cx={Math.cos(a) * 38} cy={Math.sin(a) * 38} r="3" fill={t.ink} opacity=".75" />;
            })}
            <path d="M0 -20V20M-20 0H20" stroke={t.ink} strokeWidth="6" strokeLinecap="round" />
            <circle r="8" fill={t.ink} />
          </g>
          <text x="100" y="30" textAnchor="middle" fontFamily="'Bricolage Grotesque', sans-serif" fontWeight="800" fontSize="15" letterSpacing="3" fill="#FFB800">
            LOOTVAULT
          </text>
          <text x="100" y="216" textAnchor="middle" fontFamily="'Bricolage Grotesque', sans-serif" fontWeight="800" fontSize="30" fill={t.ink}>
            {t.name.toUpperCase()}
          </text>
          <text x="100" y="236" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="9" letterSpacing="2" fill={t.ink} opacity=".75">
            1 GRADED FOIL CARD
          </text>
          <text x="100" y="285" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontWeight="700" fontSize="14" fill="#fff">
            ${t.price.toLocaleString("en-US")}
          </text>
        </g>
      </svg>
      {foil && <span className={`foil ${drift ? "foil-idle" : ""}`} style={{ ["--foil-o" as string]: 0.28, clipPath: "inset(4.5% 5% 4.5% 5%)" }} aria-hidden />}
    </div>
  );
});
