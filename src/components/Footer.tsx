import { Link } from "react-router-dom";
import { Send } from "lucide-react";
import { CONFIG } from "../config";
import { CABlock, XIcon } from "./CABlock";
import { Logo } from "./ui";

const COLS = [
  { h: "Play", links: [["Packs", "/packs"], ["Open a pack", "/open"], ["Collection", "/collection"], ["Leaderboard", "/leaderboard"]] },
  { h: "Earn", links: [["Stake cards", "/stake"], ["Trade", "/trade"], ["Quests", "/earn"], ["Holder rewards", "/rewards"]] },
  { h: "Vault", links: [["Mint a Vault Pass", "/mint"], ["Provably fair", "/fair"], ["Tokenomics", "/#tokenomics"], ["FAQ", "/#faq"]] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/[0.06] bg-surface/40">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_2fr]">
        <div className="space-y-5">
          <Logo />
          <p className="max-w-sm text-sm text-muted">{CONFIG.tagline} Graded foil cards, instant buyback, card staking and pack revenue shared with ${CONFIG.ticker} holders.</p>
          <CABlock variant="inline" />
          <div className="flex gap-2">
            <a href={CONFIG.socials.x} target="_blank" rel="noreferrer" className="btn-ghost !px-3" aria-label="X">
              <XIcon />
            </a>
            <a href={CONFIG.socials.telegram} target="_blank" rel="noreferrer" className="btn-ghost !px-3" aria-label="Telegram">
              <Send className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLS.map((c) => (
            <div key={c.h}>
              <p className="font-display text-sm font-extrabold">{c.h}</p>
              <ul className="mt-3 space-y-2">
                {c.links.map(([l, to]) => (
                  <li key={l}>
                    <Link to={to} className="text-sm text-muted transition hover:text-ink">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {CONFIG.brandName}. Demo data shown before launch.
          </p>
          <p>Card odds, values and APYs are design placeholders until launch. Cards and art are original.</p>
        </div>
      </div>
    </footer>
  );
}
