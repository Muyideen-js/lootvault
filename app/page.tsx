import Link from "next/link";

import { SectionRule } from "@/components/section-rule";
import { Pack, Slab, Tile } from "@/components/site/art";
import { BinaryRain } from "@/components/site/binary-rain";
import {
  CodeTabs,
  LiveShop,
  LiveTotals,
  WhoItsFor,
} from "@/components/site/home-live";
import { DOCS_URL } from "@/components/site/site-nav";

/**
 * The protocol site's front page, in the drafting frame: an outer hairline
 * box, dashed inner rails, sections cut by dashed rules with bracketed labels.
 */

function Corners() {
  return (
    <>
      <span className="c c-tl" aria-hidden />
      <span className="c c-tr" aria-hidden />
      <span className="c c-bl" aria-hidden />
      <span className="c c-br" aria-hidden />
    </>
  );
}

const FLOATERS = [
  {
    el: <Slab hue={40} grade="10" width={86} />,
    cls: "left-[3%] top-[6%]",
    r: -8,
    d: 0,
  },
  {
    el: <Tile variant={0} size={58} />,
    cls: "left-[13%] top-[13%]",
    r: 8,
    d: 1.2,
  },
  {
    el: <Pack label={"TCG\nPack"} width={92} />,
    cls: "left-[1%] top-[42%]",
    r: 10,
    d: 2.1,
  },
  {
    el: <Slab hue={200} grade="9.5" width={62} />,
    cls: "left-[8%] top-[70%]",
    r: -4,
    d: 0.6,
  },
  {
    el: <Tile variant={1} size={58} />,
    cls: "right-[14%] top-[14%]",
    r: -10,
    d: 1.6,
  },
  {
    el: <Slab hue={280} grade="10" width={84} />,
    cls: "right-[3%] top-[8%]",
    r: 10,
    d: 0.3,
  },
  {
    el: <Pack label={"NFT\nPack"} width={86} />,
    cls: "right-[2%] top-[44%]",
    r: -8,
    d: 2.4,
  },
  {
    el: <Slab hue={120} grade="9" width={66} />,
    cls: "right-[9%] top-[71%]",
    r: 6,
    d: 1,
  },
];

function Flow({
  sources,
  stock,
  exits,
}: {
  sources: string[];
  stock: string;
  exits: string;
}) {
  return (
    <div className="min-w-0">
      <div
        className="relative"
        style={{ height: sources.length > 1 ? 140 : 70 }}
      >
        <div className="absolute left-0 top-0 flex w-[86px] flex-col gap-2">
          {sources.map((s) => (
            <span
              key={s}
              className="label flex h-[26px] items-center justify-center"
              style={{ border: "1px solid var(--line)", color: "var(--value)" }}
            >
              {s}
            </span>
          ))}
        </div>
        <span
          className="label absolute flex h-[26px] w-[86px] items-center justify-center"
          style={{
            left: 0,
            top: sources.length * 34,
            border: "1px solid var(--accent)",
            color: "var(--accent)",
          }}
        >
          You · 75%
        </span>
        {/* collectibles → pool */}
        <span
          className="absolute h-px"
          style={{
            left: 86,
            right: "calc(36% + 86px)",
            top: 13,
            background: "var(--line)",
          }}
        />
        <span
          className="label absolute text-[9px]"
          style={{ left: "30%", top: -2 }}
        >
          Collectibles
        </span>
        <span
          className="label absolute flex h-[26px] items-center px-3"
          style={{
            right: "36%",
            top: 0,
            background: "var(--text)",
            color: "var(--bg)",
          }}
        >
          Your pool
        </span>
        {/* pool → players */}
        <span
          className="flow-line absolute h-px overflow-hidden"
          style={{ left: "64%", right: 86, top: 13, background: "var(--line)" }}
        >
          <span className="flow-pulse" />
        </span>
        <span
          className="label absolute text-[9px]"
          style={{ left: "77%", top: -2 }}
        >
          SOL
        </span>
        <span
          className="label absolute flex h-[26px] w-[86px] items-center justify-center"
          style={{
            right: 0,
            top: 0,
            border: "1px solid var(--line)",
            color: "var(--value)",
          }}
        >
          Players
        </span>
        {/* pool → you (fees) */}
        <span
          className="absolute w-px"
          style={{
            right: "calc(36% + 40px)",
            top: 26,
            height: sources.length * 34 - 26 + 13,
            background: "var(--line)",
          }}
        />
        <span
          className="flow-line absolute h-px overflow-hidden"
          style={{
            left: 86,
            right: "calc(36% + 40px)",
            top: sources.length * 34 + 13,
            background: "var(--line)",
          }}
        >
          <span className="flow-pulse flow-pulse--rev" />
        </span>
        <span
          className="label absolute text-[9px]"
          style={{ left: "30%", top: sources.length * 34 - 2 }}
        >
          Fees
        </span>
      </div>
      <dl
        className="m-0 mt-6 flex flex-col gap-3"
        style={{ borderTop: "1px solid var(--hairline)", paddingTop: 16 }}
      >
        {[
          ["Stock", stock],
          ["Exits", exits],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3">
            <dt className="label">{k}</dt>
            <span
              className="flex-1"
              style={{ borderBottom: "1px dotted var(--line)" }}
            />
            <dd className="label m-0" style={{ color: "var(--value)" }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <div
        className="mx-3.5"
        style={{
          borderInline: "1px solid var(--hairline)",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <main className="frame mx-auto max-w-[1152px]">
          {/* Hero */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0">
              <BinaryRain />
            </div>
            <div className="pointer-events-none absolute inset-0 hidden md:block">
              {FLOATERS.map((f, i) => (
                <div
                  key={i}
                  className={`absolute ${f.cls}`}
                  style={{ transform: `rotate(${f.r}deg)` }}
                >
                  <div
                    className="anim"
                    style={{
                      animation: `hover-float ${7 + (i % 3)}s ease-in-out ${-f.d}s infinite`,
                      filter: "drop-shadow(0 18px 28px rgba(0,0,0,.6))",
                    }}
                  >
                    {f.el}
                  </div>
                </div>
              ))}
            </div>
            <div className="relative flex flex-col items-center px-6 py-24 text-center sm:py-28">
              <span
                className="label flex items-center gap-2 px-3 py-2"
                style={{ background: "var(--surface)", color: "var(--value)" }}
              >
                Powered by{" "}
                <span style={{ color: "var(--accent)" }}>Solana VRF</span>
              </span>
              <h1
                className="display m-0 mt-6 text-[clamp(40px,6.2vw,64px)]"
                style={{ fontWeight: 600 }}
              >
                Gacha shops for
                <br />
                <span style={{ color: "var(--accent)" }}>any collectible</span>
              </h1>
              <p
                className="m-0 mt-6 max-w-[540px] text-[16px] leading-[1.75]"
                style={{ color: "var(--value)" }}
              >
                LootVault is the pull-shop for NFT and TCG collections. Your
                storefront, your stock, provable draws, and 75% of every fee
                reaching your wallet.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <Link
                  href="/explore"
                  className="btn-solid px-7 py-[14px] text-[12px] leading-none"
                >
                  Explore
                </Link>
                <a
                  href={DOCS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-corner px-6 py-[14px] text-[12px] leading-none"
                >
                  <Corners />
                  Docs
                </a>
              </div>
              <p
                className="m-0 mt-6 text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                About 0.2 SOL to launch
              </p>
            </div>
          </section>

          <SectionRule label="The machine" />
          <section className="grid sm:grid-cols-3">
            {[
              [
                "Provable draws",
                "Every pull is VRF-provable.",
                "Nobody deals from the bottom.",
              ],
              [
                "Your authority",
                "Your wallet owns the pool.",
                "We never hold your keys.",
              ],
              [
                "Fees, direct",
                "75% of every fee,",
                "paid by the chain itself.",
              ],
            ].map(([t, a, b], i) => (
              <div
                key={t}
                className="px-10 py-12"
                style={{ borderLeft: i ? "1px dashed var(--line)" : undefined }}
              >
                <h2 className="heading m-0 text-[26px]">{t}</h2>
                <p
                  className="m-0 mt-5 text-[15px] leading-[1.85]"
                  style={{ color: "var(--muted)" }}
                >
                  {a}
                  <br />
                  {b}
                </p>
              </div>
            ))}
          </section>

          <SectionRule label="The deal" />
          <section className="grid lg:grid-cols-[380px_minmax(0,1fr)]">
            <div className="px-10 py-12">
              <h2 className="heading m-0 text-[24px]">
                Keep 75% of every fee.
              </h2>
              <p
                className="m-0 mt-4 text-[14px] leading-[1.75]"
                style={{ color: "var(--muted)" }}
              >
                About 0.2 SOL and one transaction to launch, nothing to operate.
                The protocol runs the randomness, the cranks and the backend.
                You hold the pool and its keys.
              </p>
            </div>
            <div
              className="px-10 py-12"
              style={{ borderLeft: "1px dashed var(--line)" }}
            >
              <div className="flex justify-between">
                <span className="label">Every pull fee</span>
                <span className="label" style={{ color: "var(--value)" }}>
                  100%
                </span>
              </div>
              <div className="mt-3 flex h-[30px]">
                <span
                  className="label flex items-center px-5"
                  style={{
                    width: "75%",
                    background: "var(--accent-lit)",
                    color: "var(--bg)",
                  }}
                >
                  You · 75%
                </span>
                <span
                  className="label flex items-center px-3"
                  style={{
                    width: "25%",
                    background:
                      "repeating-linear-gradient(135deg, transparent 0 5px, var(--line) 5px 6px)",
                    color: "var(--muted)",
                  }}
                >
                  Protocol · 25%
                </span>
              </div>
              {[
                ["To launch", "~0.2 SOL"],
                ["To operate", "0"],
              ].map(([k, v]) => (
                <div key={k} className="mt-4 flex items-baseline gap-3">
                  <span className="label">{k}</span>
                  <span
                    className="flex-1"
                    style={{ borderBottom: "1px dotted var(--line)" }}
                  />
                  <span className="label" style={{ color: "var(--value)" }}>
                    {v}
                  </span>
                </div>
              ))}
              <p
                className="label m-0 mt-6 pt-5"
                style={{ borderTop: "1px solid var(--hairline)" }}
              >
                Enforced by the program on every pull
              </p>
            </div>
          </section>

          <SectionRule label="Two ways to run it" />
          {[
            {
              t: "Own stock",
              b: "The machine sells from your inventory, the way a shop does. Nobody else can put anything in.",
              s: ["You"],
              st: "Only your inventory",
              ex: "NFT · Buyback",
            },
            {
              t: "Decentralised",
              b: "Anyone can stock your pool, from collections you whitelist. You curate, the community supplies.",
              s: ["You", "Holders", "Anyone"],
              st: "Whitelisted collections",
              ex: "NFT · Buyback · Relist",
            },
          ].map((w, i) => (
            <section
              key={w.t}
              className="grid gap-8 px-10 py-12 lg:grid-cols-[300px_minmax(0,1fr)]"
              style={{ borderTop: i ? "1px solid var(--hairline)" : undefined }}
            >
              <div>
                <h3 className="heading m-0 text-[20px]">{w.t}</h3>
                <p
                  className="m-0 mt-4 text-[14px] leading-[1.75]"
                  style={{ color: "var(--muted)" }}
                >
                  {w.b}
                </p>
              </div>
              <div className="scroll-quiet overflow-x-auto">
                <div className="min-w-[560px]">
                  <Flow sources={w.s} stock={w.st} exits={w.ex} />
                </div>
              </div>
            </section>
          ))}

          <SectionRule label="How it works" />
          <section className="px-10 py-12">
            <ol
              className="m-0 grid list-none p-0 sm:grid-cols-2 lg:grid-cols-4"
              style={{ border: "1px solid var(--hairline)" }}
            >
              {[
                [
                  "Launch",
                  "Pick a mode, pay the rent, own the pool. One transaction.",
                ],
                [
                  "Whitelist",
                  "Name the collections your pool admits, and their backing.",
                ],
                [
                  "Stock",
                  "Deposit NFTs: you in own stock, the crowd in decentralised.",
                ],
                [
                  "Earn",
                  "Pulls pay fees. Claim whenever: the chain itself pays you.",
                ],
              ].map(([t, b], i) => (
                <li
                  key={t}
                  className="px-6 py-6"
                  style={{
                    borderLeft: i ? "1px solid var(--hairline)" : undefined,
                  }}
                >
                  <span className="flex items-baseline gap-2">
                    <span
                      className="figure text-[11px]"
                      style={{ color: "var(--accent)" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="heading text-[15px]">{t}</span>
                  </span>
                  <p
                    className="m-0 mt-4 text-[13px] leading-[1.7]"
                    style={{ color: "var(--muted)" }}
                  >
                    {b}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <SectionRule label="In code" />
          <section className="px-10 py-12">
            <div
              className="grid lg:grid-cols-2"
              style={{
                border: "1px solid var(--hairline)",
                background: "var(--surface)",
              }}
            >
              <CodeTabs />
              <LiveShop />
            </div>
          </section>

          <SectionRule label="Case study" />
          <section className="px-10 py-12">
            <LiveTotals />
          </section>

          <SectionRule label="Who it's for" />
          <section className="px-10 py-14">
            <h2 className="heading m-0 mb-10 text-center text-[32px]">
              Any collection can sell pulls.
            </h2>
            <WhoItsFor />
            <p
              className="m-0 mt-8 text-center text-[12px]"
              style={{ color: "var(--muted)" }}
            >
              Accepts classic Metaplex NFTs, pNFTs with enforced royalties, and
              Metaplex Core, including vaulted TCG cards.
            </p>
          </section>
        </main>
      </div>

      <section className="px-6 py-24 text-center">
        <h2 className="heading m-0 text-[clamp(30px,4vw,40px)]">
          One wizard, four steps, about 0.2 SOL.
        </h2>
        <p className="m-0 mt-4 text-[14px]" style={{ color: "var(--muted)" }}>
          Your pool, your authority, your 75%, from the first block.
        </p>
        <Link
          href="/create"
          className="btn-solid mt-8 inline-block px-7 py-[14px] text-[12px] leading-none"
        >
          Create your gacha
        </Link>
      </section>
    </>
  );
}
