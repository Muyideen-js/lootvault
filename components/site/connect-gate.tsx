"use client";

/**
 * The empty state for Create and Manage: until a wallet is connected there
 * is nothing to sign with and nothing to read, so the page asks for one.
 */

import { useState, type ReactNode } from "react";

import { friendlyConnect } from "@/components/wallet-chip";
import { connectWallet, useWalletOwner } from "@/lib/gacha/wallet";

export function ConnectGate({ disconnected, connected }: { disconnected: ReactNode; connected: ReactNode }) {
  const owner = useWalletOwner();
  const [err, setErr] = useState<string | null>(null);
  if (owner) return <>{connected}</>;
  return (
    <div className="flex flex-col items-center px-6 py-24 text-center">
      <span className="label">No wallet connected</span>
      <p className="m-0 mt-5 max-w-[360px] text-[13px] leading-[1.65]" style={{ color: "var(--value)" }}>
        {disconnected}
      </p>
      <button
        type="button"
        onClick={() => {
          setErr(null);
          void connectWallet().catch((e) => setErr(friendlyConnect(e)));
        }}
        className="btn-solid mt-6 px-5 py-[11px] text-[11.5px] leading-none"
      >
        Connect wallet
      </button>
      {err && (
        <p className="m-0 mt-4 max-w-[320px] text-[12px]" style={{ color: "var(--muted)" }}>
          {err}
        </p>
      )}
    </div>
  );
}
