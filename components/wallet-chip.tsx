"use client";

/**
 * The wallet in the rail: the invitation, or the identity. Connected, the
 * chip reads as a cert number — because that is what an address is here —
 * and opens a menu with the whole of it, a copy, and the way out. Any EVM
 * wallet, put on Elysium as it connects (lib/elysium).
 */

import { useEffect, useRef, useState } from "react";

import { connectEvm, disconnectEvm, friendlyEvmError, useEvmAccount, useRestoreEvm } from "@/lib/elysium";

export function WalletChip() {
  const owner = useEvmAccount();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // The first mount asks the wallet for the session it already trusts.
  useRestoreEvm();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!owner) {
    return (
      <span className="relative">
        <button
          onClick={() => {
            setConnectError(null);
            void connectEvm().catch((e) => setConnectError(friendlyEvmError(e)));
          }}
          className="btn-solid px-4 py-[9px] text-[11.5px]"
        >
          Connect
        </button>
        {connectError && (
          <span
            role="alert"
            className="absolute top-full right-0 z-50 mt-1.5 w-[240px] px-3 py-2 text-[11.5px] leading-[1.5]"
            style={{ background: "var(--surface)", border: "1px solid var(--line)", color: "var(--accent-lit)" }}
          >
            {connectError}
          </span>
        )}
      </span>
    );
  }

  const address = owner;
  const item =
    "flex w-full items-center px-3 py-2 text-left text-[12.5px] transition-colors hover:bg-[var(--cell)]";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onContextMenu={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
        className="figure flex items-center gap-2 rounded-[3px] px-3 py-[9px] text-[11.5px] transition-colors"
        style={{ border: "1px solid var(--line)", color: "var(--muted)" }}
      >
        <span className="size-[6px] rounded-full" style={{ background: "var(--uncommon)" }} aria-hidden />
        {address.slice(0, 6)}…{address.slice(-4)}
      </button>
      {open && (
        <div
          role="menu"
          className="panel absolute right-0 z-50 mt-2 w-[230px] overflow-hidden py-1"
        >
          <p className="figure m-0 truncate px-3 pt-2 pb-2.5 text-[11px]" style={{ color: "var(--faint)" }} title={address}>
            {address}
          </p>
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={async () => {
              await navigator.clipboard.writeText(address).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
          >
            {copied ? "Copied" : "Copy address"}
          </button>
          <button
            type="button"
            role="menuitem"
            className={item}
            style={{ color: "var(--accent-lit)" }}
            onClick={async () => {
              setOpen(false);
              disconnectEvm();
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

