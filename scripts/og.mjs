// Generates public/og.png (1200x630) for link previews (Telegram / X).
// Run: npm run og   (re-run after changing brand name, ticker or colours)
import sharp from "sharp";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const get = (k, d) => (src.match(new RegExp(`${k}:\\s*"([^"]*)"`)) || [])[1] ?? d;
const brand = get("brandName", "LOOTVAULT");
const ticker = get("ticker", "LOOT");
const bg = get("bg", "#0B0712");
const primary = get("primary", "#FFB800");
const accent = get("accent", "#B14CFF");

// A foil card: gradient frame, art window, vault dial emblem, holo stripes.
const card = (x, y, rot, a, b, label, id) => `
  <g transform="translate(${x} ${y}) rotate(${rot})">
    <defs>
      <linearGradient id="f${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
      <radialGradient id="w${id}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${a}" stop-opacity=".9"/><stop offset="1" stop-color="#140d20"/></radialGradient>
      <clipPath id="c${id}"><rect x="-120" y="-166" width="240" height="332" rx="16"/></clipPath>
    </defs>
    <rect x="-120" y="-166" width="240" height="332" rx="16" fill="url(#f${id})"/>
    <rect x="-110" y="-156" width="220" height="312" rx="11" fill="#140d20"/>
    <rect x="-100" y="-128" width="200" height="170" rx="8" fill="url(#w${id})"/>
    <g transform="translate(0 -43)">
      <circle r="44" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5"/>
      <path d="M0 -24V24M-24 0H24" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <circle r="9" fill="#fff"/>
    </g>
    <text x="-98" y="-138" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="15" fill="#fff">${label}</text>
    <rect x="-100" y="60" width="200" height="12" rx="6" fill="#ffffff22"/>
    <rect x="-100" y="82" width="150" height="10" rx="5" fill="#ffffff14"/>
    <rect x="-100" y="100" width="170" height="10" rx="5" fill="#ffffff14"/>
    <g clip-path="url(#c${id})" opacity=".18">
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${-200 + i * 60}" y="-260" width="18" height="520" fill="#fff" transform="rotate(24)"/>`).join("")}
    </g>
  </g>`;

const half = brand.length - 5 > 0 ? brand.length - 5 : Math.ceil(brand.length / 2);
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="g1" cx="80%" cy="45%" r="55%"><stop offset="0" stop-color="${accent}" stop-opacity="0.45"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="10%" cy="0%" r="50%"><stop offset="0" stop-color="${primary}" stop-opacity="0.22"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${accent}" fill-opacity="0.18"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="${bg}"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <rect width="1200" height="630" fill="url(#g1)"/>
  <rect width="1200" height="630" fill="url(#g2)"/>
  ${card(820, 330, -16, "#6FA4FF", "#10307A", "SAPPHIRE", 1)}
  ${card(1060, 320, 14, "#9CF3FF", "#1F5DA8", "DIAMOND", 2)}
  ${card(945, 300, 0, "#FF7AD9", "#5A13A8", "MYTHIC", 3)}
  <g transform="translate(70 92)">
    <rect width="64" height="64" rx="16" fill="${primary}"/>
    <circle cx="32" cy="32" r="17" fill="none" stroke="${bg}" stroke-width="5"/>
    <path d="M32 15v8M32 41v8M15 32h8M41 32h8" stroke="${bg}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="5" fill="${bg}"/>
  </g>
  <text x="70" y="270" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="96" fill="#F4EEFF">${brand.slice(0, half)}<tspan fill="${primary}">${brand.slice(half)}</tspan></text>
  <text x="72" y="335" font-family="Arial, sans-serif" font-weight="700" font-size="36" fill="#F4EEFF">Rip foil. Keep the hit,</text>
  <text x="72" y="380" font-family="Arial, sans-serif" font-weight="700" font-size="36" fill="#F4EEFF">or take the buyback.</text>
  <g font-family="Arial, sans-serif" font-size="20" font-weight="700">
    <rect x="70" y="440" width="246" height="46" rx="23" fill="${primary}" fill-opacity="0.14" stroke="${primary}" stroke-opacity="0.5"/>
    <text x="193" y="470" text-anchor="middle" fill="${primary}">6 tiers · $10–$1,000</text>
    <rect x="330" y="440" width="186" height="46" rx="23" fill="#ffffff0d" stroke="#ffffff26"/>
    <text x="423" y="470" text-anchor="middle" fill="#F4EEFF">Provably fair</text>
    <rect x="530" y="440" width="110" height="46" rx="23" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.6"/>
    <text x="585" y="470" text-anchor="middle" fill="#F4EEFF">$${ticker}</text>
  </g>
  <text x="72" y="560" font-family="Arial, sans-serif" font-size="20" fill="#9A8DB3">Graded foil packs · instant buyback · card staking · holder rewards</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(new URL("../public/og.png", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
console.log("public/og.png written");
