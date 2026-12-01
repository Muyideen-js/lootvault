import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Coins, Menu, Wallet, X } from "lucide-react";
import { CONFIG } from "../config";
import { useVault } from "../lib/vault";
import { credits } from "../lib/format";
import { CABlock } from "./CABlock";
import { useWallet } from "./WalletModal";
import { Logo } from "./ui";

const MAIN = [
  { to: "/packs", label: "Packs" },
  { to: "/open", label: "Open" },
  { to: "/collection", label: "Collection" },
  { to: "/trade", label: "Trade" },
  { to: "/stake", label: "Stake" },
  { to: "/earn", label: "Earn" },
];
const MORE = [
  { to: "/mint", label: "Mint", sub: "Genesis Vault Pass" },
  { to: "/rewards", label: "Holder rewards", sub: `Share pack revenue with $${CONFIG.ticker}` },
  { to: "/leaderboard", label: "Leaderboard", sub: "Biggest hits and top collectors" },
  { to: "/fair", label: "Provably fair", sub: "Verify any pull yourself" },
];

function Balance() {
  const { balance } = useVault();
  if (!CONFIG.DEMO_MODE) return null;
  return (
    <Link to="/open" className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold text-primary sm:inline-flex" title="Demo credits">
      <Coins className="h-3.5 w-3.5" />
      {credits(balance)}
    </Link>
  );
}

export function Navbar() {
  const openWallet = useWallet();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    setMore(false);
  }, [pathname]);
  useEffect(() => {
    if (!more) return;
    const close = (e: MouseEvent) => !moreRef.current?.contains(e.target as Node) && setMore(false);
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [more]);

  const link = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-white/[0.06] text-ink" : "text-muted hover:text-ink"}`;
  const moreActive = MORE.some((m) => pathname.startsWith(m.to));

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-bg/80 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center gap-3">
        <Link to="/" aria-label="LOOTVAULT home" className="shrink-0">
          <Logo />
        </Link>
        <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
          {MAIN.map((l) => (
            <NavLink key={l.to} to={l.to} className={link}>
              {l.label}
            </NavLink>
          ))}
          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMore((v) => !v)}
              className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${moreActive ? "bg-white/[0.06] text-ink" : "text-muted hover:text-ink"}`}
              aria-expanded={more}
            >
              More <ChevronDown className={`h-4 w-4 transition ${more ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {more && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-white/10 bg-surface p-2 shadow-2xl"
                >
                  {MORE.map((m) => (
                    <Link key={m.to} to={m.to} className="block rounded-xl px-3 py-2.5 transition hover:bg-white/[0.05]">
                      <p className="text-sm font-semibold">{m.label}</p>
                      <p className="text-xs text-muted">{m.sub}</p>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden xl:block">
            <CABlock variant="pill" />
          </div>
          <Balance />
          <button onClick={openWallet} className="btn-primary hidden !py-2 sm:inline-flex">
            <Wallet className="h-4 w-4" /> Connect
          </button>
          <button onClick={() => setOpen((v) => !v)} className="rounded-lg p-2 text-ink hover:bg-white/5 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/[0.06] lg:hidden">
            <div className="container-x flex flex-col gap-1 py-4">
              {[...MAIN, ...MORE].map((l) => (
                <NavLink key={l.to} to={l.to} className={link}>
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <CABlock variant="pill" />
                {CONFIG.DEMO_MODE && <MobileBalance />}
              </div>
              <button onClick={openWallet} className="btn-primary mt-3">
                <Wallet className="h-4 w-4" /> Connect wallet
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MobileBalance() {
  const { balance } = useVault();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold text-primary">
      <Coins className="h-3.5 w-3.5" /> {credits(balance)} demo credits
    </span>
  );
}
