// Bakes the LootVault label onto the blank black foil: public/art/pack-genesis.webp,
// the Genesis pool's pack art. Run: node scripts/genesis-pack.mjs
import sharp from "sharp";

const base = "public/art/pack-black.webp";
const { width: W, height: H } = await sharp(base).metadata();
const x = W * 0.14;
const big = W * 0.21;
const chest =
  '<path d="M6 17c0-6 6-10 14-10s14 4 14 10z" fill="#ff8700"/>' +
  '<rect x="6" y="18.5" width="28" height="15" rx="2.5" fill="#ff8700"/>' +
  '<rect x="16.5" y="15" width="7" height="9" rx="1.8" fill="#120800"/>';
const text = (y, size, body, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size}" fill="#fff" ${extra}>${body}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <g transform="translate(${x} ${H * 0.115}) scale(${W * 0.0026})">${chest}</g>
  <text x="${x + W * 0.12}" y="${H * 0.155}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${W * 0.085}" fill="#fff">LootVault</text>
  ${text(H * 0.62, big * 0.82, "Genesis", 'letter-spacing="-3"')}
  ${text(H * 0.62 + big * 0.95, big, "Pack", 'letter-spacing="-3"')}
  <text x="${x}" y="${H * 0.855}" font-family="Consolas, monospace" font-weight="700" font-size="${W * 0.045}" fill="rgba(255,255,255,.6)" letter-spacing="2">PROVABLE · VRF</text>
</svg>`;

await sharp(base)
  .composite([{ input: Buffer.from(svg), left: 0, top: 0 }])
  .webp({ quality: 88, alphaQuality: 90 })
  .toFile("public/art/pack-genesis.webp");
console.log("public/art/pack-genesis.webp written");
