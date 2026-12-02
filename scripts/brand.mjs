// Regenerates the LootVault brand assets from app/icon.svg:
// app/favicon.ico, app/apple-icon.png, app/opengraph-image.png.
// Run: node scripts/brand.mjs   (needs `npm i -D sharp` or sharp on the path)
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const icon = readFileSync(new URL("../app/icon.svg", import.meta.url));
const at = (p) => new URL(`../${p}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

// favicon.ico holding a single 48px PNG (ICO allows embedded PNG data)
const png48 = await sharp(icon).resize(48, 48).png().toBuffer();
const head = Buffer.alloc(22);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(1, 4);
head.writeUInt8(48, 6);
head.writeUInt8(48, 7);
head.writeUInt16LE(1, 10);
head.writeUInt16LE(32, 12);
head.writeUInt32LE(png48.length, 14);
head.writeUInt32LE(22, 18);
writeFileSync(at("app/favicon.ico"), Buffer.concat([head, png48]));

await sharp(icon).resize(180, 180).png().toFile(at("app/apple-icon.png"));

const mark = readFileSync(new URL("../app/icon.svg", import.meta.url), "utf8")
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "")
  .replace('<rect width="40" height="40" rx="9" fill="#131313"/>', "");
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="78%" cy="45%" r="55%"><stop offset="0" stop-color="#FF8700" stop-opacity=".28"/><stop offset="1" stop-color="#080404" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#ffffff" stroke-opacity=".04"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="#080404"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <svg x="760" y="150" width="340" height="340" viewBox="0 0 40 40">${mark.replace(/#131313/g, "#080404")}</svg>
  <svg x="80" y="78" width="64" height="64" viewBox="0 0 40 40">${mark.replace(/#131313/g, "#080404")}</svg>
  <text x="160" y="124" font-family="Arial, sans-serif" font-weight="800" font-size="46" fill="#ffffff" letter-spacing="-1">Loot<tspan fill="#FF8700">Vault</tspan></text>
  <text x="80" y="300" font-family="Arial, sans-serif" font-weight="800" font-size="74" fill="#ffffff" letter-spacing="-2">Pull a graded card.</text>
  <text x="80" y="390" font-family="Arial, sans-serif" font-weight="800" font-size="74" fill="#ffffff" letter-spacing="-2">Keep it, or take</text>
  <text x="80" y="480" font-family="Arial, sans-serif" font-weight="800" font-size="74" fill="#FF8700" letter-spacing="-2">the buyback.</text>
  <text x="80" y="560" font-family="Courier New, monospace" font-size="22" fill="#929292">PROVABLE DRAWS · ON-CHAIN PACKS · ELYSIUM</text>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(at("app/opengraph-image.png"));
console.log("favicon.ico, apple-icon.png, opengraph-image.png written");
