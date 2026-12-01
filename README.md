# LOOTVAULT: trading-card gacha ($LOOT)

Vite + React 18 + TypeScript + Tailwind v3 + Framer Motion + Recharts. Static build, all demo data, no wallet needed.

Forked from the MIT-licensed [opengacha](https://github.com/willmexi/opengacha) storefront: its pack-reveal stage machine, reel physics and rarity/odds model are adapted in `src/components/PackRip.tsx`, `src/components/Reel.tsx` and `src/lib/gacha.ts`. See `LICENSE` for the original notice. The original project's name does not appear in the UI.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/
```

## Change per launch: `src/config.ts`

| Field | What it does |
|---|---|
| `TOKEN_CA` | Empty = "CA: Coming soon" everywhere (navbar, hero, tokenomics, holder rewards, footer). Paste the address = copy button + pump.fun / DexScreener / Solscan links. |
| `DEMO_MODE` | `true`: packs open, cards stake, trade and mint with demo credits stored in the visitor's browser. `false`: those buttons open the wallet modal; a free "Preview a rip" stays available. |
| `demoStartBalance` | Demo credits a first-time visitor starts with. |
| `brandName`, `ticker`, `tagline`, `description` | Used across the UI **and** injected into `<title>` / Open Graph tags at build. |
| `socials.x`, `socials.telegram` | All X / Telegram buttons. |
| `buybackRate` | Instant sell-back share of a card's vault value (default 0.9). |
| `siteUrl` | Absolute URL for link previews. Auto-detected on Vercel; set it for a custom domain. |
| `totalSupply`, `allocation`, `feeSplit`, `launchType`, `teamAllocation`, `buySellTax` | Tokenomics section, fee flow, holder-rewards share. |
| `colors` | Whole theme (CSS variables). |

After changing brand name / ticker / colours, regenerate the link-preview image: `npm run og` (writes `public/og.png`).

Preview the "launched" CA state locally: `npm run dev`, then open `http://localhost:5173/?previewCA=<any-address>` (dev only; ignored in production builds).

## Data

- `src/data/cards.ts`: 60 original cards, 3 sets, 6 elements, 5 rarities. Card art is generated SVG (`src/components/CardArt.tsx`), no external images.
- `src/data/tiers.ts`: the six packs (Silver $10 → Mythic $1,000), odds per rarity and value bands. Expected value is computed from these, never typed in.
- `src/data/content.ts`: steps, FAQ, utility cards, quests.
- Staking APYs, lock boosts and the Vault Pass boost live in `src/lib/vault.ts`.

All odds, values and APYs are design placeholders until launch; the footer states "Demo data shown before launch."

## Provably fair

Draws use `HMAC-SHA256(serverSeed, "clientSeed:nonce")` (`src/lib/fair.ts`, pure JS, checked against Node's crypto). The first 4 bytes pick rarity on the tier's odds table, the next pick card, value and grade. The visitor sees the server-seed hash before pulling, can change the client seed, and rotating reveals the old seed so `/fair` can recompute any pull.

## Deploy (Vercel)

Import the folder → Framework preset **Vite** → Build `npm run build` → Output `dist`. `vercel.json` already contains the SPA rewrite.
Or: `npm run build` and drag the `dist/` folder into Vercel / Netlify.
