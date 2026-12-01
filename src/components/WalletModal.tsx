import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Lock, ShieldCheck, X } from "lucide-react";
import { CONFIG } from "../config";

const WalletCtx = createContext<() => void>(() => {});

const WALLETS = [
  { name: "Phantom", tag: "Popular", from: "#7B61FF", to: "#AB9FF2" },
  { name: "Solflare", tag: "", from: "#FC7227", to: "#FFC10B" },
  { name: "Backpack", tag: "", from: "#E33E3F", to: "#FF8A8A" },
];

type Phase = { kind: "list" } | { kind: "connecting"; wallet: string } | { kind: "soon"; wallet: string };

export function WalletProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "list" });
  const openModal = useCallback(() => {
    setPhase({ kind: "list" });
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (phase.kind !== "connecting") return;
    const t = setTimeout(() => setPhase({ kind: "soon", wallet: phase.wallet }), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <WalletCtx.Provider value={openModal}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Connect wallet"
              className="w-full max-w-md rounded-t-3xl border border-white/10 bg-surface p-6 shadow-2xl sm:rounded-3xl"
              initial={{ y: 40, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Connect a wallet</h3>
                <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-ink" aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {phase.kind === "list" && (
                <div className="space-y-2.5">
                  {WALLETS.map((w) => (
                    <button
                      key={w.name}
                      onClick={() => setPhase({ kind: "connecting", wallet: w.name })}
                      className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-left transition hover:border-primary/50 hover:bg-white/[0.05]"
                    >
                      <span
                        className="grid h-10 w-10 place-items-center rounded-xl font-display text-lg font-bold text-white"
                        style={{ background: `linear-gradient(135deg, ${w.from}, ${w.to})` }}
                      >
                        {w.name[0]}
                      </span>
                      <span className="flex-1 font-semibold">{w.name}</span>
                      {w.tag && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">{w.tag}</span>}
                    </button>
                  ))}
                  <p className="flex items-center gap-2 pt-3 text-xs text-muted">
                    <ShieldCheck className="h-4 w-4" /> No wallet needed to explore. Every pack, page and pull is open now.
                  </p>
                </div>
              )}

              {phase.kind === "connecting" && (
                <div className="flex flex-col items-center py-10 text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="mt-4 font-semibold">Connecting to {phase.wallet}…</p>
                  <p className="mt-1 text-sm text-muted">Approve the request in your wallet.</p>
                </div>
              )}

              {phase.kind === "soon" && (
                <div className="flex flex-col items-center py-8 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15">
                    <Lock className="h-7 w-7 text-primary" />
                  </div>
                  <p className="mt-4 font-display text-lg font-bold">Wallet connection opens at launch</p>
                  <p className="mt-1 max-w-xs text-sm text-muted">
                    Packs open on-chain with ${CONFIG.ticker} at launch. Until then, rip demo packs, build a binder, stake and trade with demo credits.
                  </p>
                  <div className="mt-6 flex gap-2">
                    <button onClick={() => setOpen(false)} className="btn-primary">Keep exploring</button>
                    <a href={CONFIG.socials.x} target="_blank" rel="noreferrer" className="btn-ghost">Follow on X</a>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </WalletCtx.Provider>
  );
}

export const useWallet = () => useContext(WalletCtx);
