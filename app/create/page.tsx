import type { Metadata } from "next";

import { ConnectGate } from "@/components/site/connect-gate";
import { TypeHeading } from "@/components/site/type-heading";

export const metadata: Metadata = { title: "Create · LootVault" };

const STEPS = ["Name", "Mode", "Pool settings", "Review & launch"];

export default function Create() {
  return (
    <div className="mx-3.5" style={{ borderInline: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
      <main className="frame mx-auto grid min-h-[calc(100vh-62px)] max-w-[1152px] md:grid-cols-[232px_minmax(0,1fr)]">
        <aside style={{ borderRight: "1px dashed var(--line)" }}>
          <div className="px-5 py-7" style={{ borderBottom: "1px solid var(--hairline)" }}>
            <p className="label m-0">Your pool</p>
            <p className="heading m-0 mt-3 text-[14px] uppercase" style={{ letterSpacing: ".04em" }}>
              Unnamed pool
            </p>
          </div>
          <ol className="m-0 flex list-none flex-col gap-1 p-0 py-6">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-baseline gap-3 px-5 py-2.5">
                <span className="figure text-[10.5px]" style={{ color: "var(--faint)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[13px]" style={{ color: "var(--muted)" }}>
                  {s}
                </span>
              </li>
            ))}
          </ol>
        </aside>
        <section>
          <div className="px-8 py-10" style={{ borderBottom: "1px dashed var(--line)" }}>
            <TypeHeading as="h1" text="Connect and sign to create." speed={30} className="heading m-0 text-[24px]" />
            <p className="m-0 mt-4 text-[13px]" style={{ color: "var(--muted)" }}>
              A pool commits this wallet as its authority. Connect, link X, sign, and the wizard opens.
            </p>
          </div>
          <ConnectGate
            disconnected="Connect the wallet that will own the pool. It becomes the authority the moment you launch."
            connected={
              <div className="flex flex-col items-center px-6 py-24 text-center">
                <span className="label" style={{ color: "var(--accent)" }}>
                  Wallet connected
                </span>
                <p className="m-0 mt-5 max-w-[380px] text-[13px] leading-[1.65]" style={{ color: "var(--value)" }}>
                  Pool creation opens at launch. This wallet will be the pool&apos;s authority from the first block.
                </p>
              </div>
            }
          />
        </section>
      </main>
    </div>
  );
}
