import type { ReactNode } from "react";
import { TypeHeading } from "@/components/site/type-heading";

/** The shared frame for Terms and Privacy: a title, a date, numbered sections. */
export function Legal({ title, sections }: { title: string; sections: [string, ReactNode][] }) {
  return (
    <div className="mx-3.5" style={{ borderInline: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
      <main className="frame mx-auto max-w-[1152px]">
        <div className="px-8 py-10" style={{ borderBottom: "1px dashed var(--line)" }}>
          <TypeHeading as="h1" text={title} className="heading m-0 text-[24px]" />
          <p className="label m-0 mt-4">Pre-launch · storefront live on Solana devnet</p>
        </div>
        <div className="mx-auto max-w-[720px] px-8 py-12">
          {sections.map(([h, body], i) => (
            <section key={h} className="mb-10">
              <h2 className="heading m-0 flex items-baseline gap-3 text-[16px]">
                <span className="figure text-[11px]" style={{ color: "var(--accent)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {h}
              </h2>
              <p className="m-0 mt-3 text-[13.5px] leading-[1.8]" style={{ color: "var(--muted)" }}>
                {body}
              </p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
