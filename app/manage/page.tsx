import type { Metadata } from "next";

import { ConnectGate } from "@/components/site/connect-gate";
import { TypeHeading } from "@/components/site/type-heading";

export const metadata: Metadata = { title: "Manage · LootVault" };

export default function Manage() {
  return (
    <div className="mx-3.5" style={{ borderInline: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
      <main className="frame mx-auto min-h-[calc(100vh-62px)] max-w-[1152px]">
        <div className="px-8 py-10" style={{ borderBottom: "1px dashed var(--line)" }}>
          <TypeHeading as="h1" text="Pools." className="heading m-0 text-[24px]" />
          <p className="m-0 mt-4 text-[13px]" style={{ color: "var(--muted)" }}>
            Every pool this wallet holds the authority for, read from the chain.
          </p>
        </div>
        <ConnectGate
          disconnected={
            <>
              <span className="heading block text-[18px]" style={{ color: "var(--text)" }}>
                Connect to see your pools.
              </span>
              <span className="mt-3 block">Your pools are read straight from the chain, so the console needs the wallet that owns them.</span>
            </>
          }
          connected={
            <div className="flex flex-col items-center px-6 py-24 text-center">
              <span className="label">No pools yet</span>
              <p className="m-0 mt-5 max-w-[380px] text-[13px] leading-[1.65]" style={{ color: "var(--value)" }}>
                This wallet holds no pool authority. Pools you launch appear here.
              </p>
            </div>
          }
        />
      </main>
    </div>
  );
}
