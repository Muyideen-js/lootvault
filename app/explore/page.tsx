import type { Metadata } from "next";
import Link from "next/link";

import { ExploreGrid } from "@/components/site/explore-grid";
import { TypeHeading } from "@/components/site/type-heading";

export const metadata: Metadata = { title: "Explore · LootVault" };

export default function Explore() {
  return (
    <div className="mx-3.5" style={{ borderInline: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
      <main className="frame mx-auto max-w-[1152px]">
        <section className="flex flex-wrap items-start justify-between gap-6 px-8 py-10">
          <div className="max-w-[680px]">
            <TypeHeading as="h1" text="Explore." className="heading m-0 text-[24px]" />
            <p className="m-0 mt-4 text-[13px] leading-[1.7]" style={{ color: "var(--muted)" }}>
              Every gacha with a published page. Listed on LootVault means we reviewed it and sell it as a pack; everything else is a creator&apos;s own pool, pulls at your own judgement.
            </p>
          </div>
          <Link href="/create" className="btn-solid px-5 py-[11px] text-[11px] leading-none">
            + Create your gacha
          </Link>
        </section>
        <ExploreGrid />
      </main>
    </div>
  );
}
