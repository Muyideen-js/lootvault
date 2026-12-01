import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";

import { Chrome } from "@/components/site/chrome";
import { IS_DEVNET } from "@/lib/cluster";
import "./globals.css";

/* The app's two faces: Geist for prose and headings, Geist Mono for every
   label, figure and control. Same pairing as opengacha.io. */

const DESCRIPTION =
  "LootVault: pull a real graded card from an on-chain pack, then keep it or take the buyback. Provable draws on Solana.";

/* Where this storefront lives, for absolute share-card URLs: set
   NEXT_PUBLIC_SITE_URL on your host; Vercel's own URL is the fallback, and a
   local dev build just serves relative paths. The card itself is
   app/opengraph-image.png, swap it for your own. */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: "LootVault", template: "%s" },
  description: DESCRIPTION,
  applicationName: "LootVault",
  openGraph: {
    title: "LootVault · pull, keep or cash out",
    description: DESCRIPTION,
    siteName: "LootVault",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "LootVault", description: DESCRIPTION },
};

/* Dark is the default, as on opengacha.io, so only an explicit "light" is
   stamped — before paint, or the page flickers on every load. */
const THEME_BOOT = `try{if(localStorage.theme==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="antialiased">
        {/* Devnet only: say so on every page, and say how to get in. */}
        {IS_DEVNET && (
          <p className="label m-0 px-4 py-2 text-center" style={{ borderBottom: "1px solid var(--line)" }}>
            Devnet demo · nothing here costs real money · get SOL at{" "}
            <a href="https://faucet.solana.com" target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>
              faucet.solana.com
            </a>{" "}
            · set your wallet to Solana Devnet (Phantom: Developer Settings, Testnet Mode)
          </p>
        )}
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
