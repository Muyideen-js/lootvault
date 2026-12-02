"use client";

/**
 * Screen one: packs.
 *
 * The case holds the pack; the shelf under it holds the pull. usePlay owns
 * the chain (quote, request, wait, settle) and this file owns what you see:
 * the rip starts when the transaction is in, waits on the pack while the
 * draw lands, prints the cert, seals the card, and then asks what you want
 * done with it.
 *
 * "Pull free" runs the same rip on a random card from the pool, then asks
 * the same keep-or-buyback question with the pool's real bid, no wallet and
 * no SOL, so nobody has to connect anything to see what they are buying.
 * Free pulls are remembered in this browser.
 *
 * `?pack=<slug>` opens a pack announced for launch (lib/packs): its own
 * name, art and copy, and the free pull, which draws from the live pool.
 * Paid pulls wait for that pack's own pool to go on chain.
 */

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { BuilderPanel } from "@/components/builder-panel";
import { ExitChoice } from "@/components/exit-choice";
import { Storefront } from "@/components/frame";
import { PackRip } from "@/components/packs";
import { PullControls } from "@/components/pull-controls";
import { SideTabs, type Tab } from "@/components/side-tabs";
import { DemoChoice, FreePullHistory, useFreePulls, type DemoPull } from "@/components/demo-choice";
import { cashOutPayout, sol } from "@/lib/gacha/price";
import { PACK_ACCENT, PACK_ART, upcomingPack, type PackEntry } from "@/lib/packs";
import { usePlay } from "@/lib/play";
import { usePoolSlug } from "@/lib/use-pool-slug";
import { formatOdds, revealCard } from "@/lib/reveal";

export default function PacksScreen() {
  return (
    <Suspense>
      <PacksRoute />
    </Suspense>
  );
}

function PacksRoute() {
  const [slug, setSlug] = usePoolSlug();
  const upcoming = upcomingPack(useSearchParams().get("pack"));
  // Keyed on the slug so a pack switch is a clean remount: no draw state
  // from one pool ever meets the price of another.
  return <Packs key={`${slug}-${upcoming?.slug ?? ""}`} slug={slug} onPick={setSlug} upcoming={upcoming} />;
}

function Packs({ slug, onPick, upcoming }: { slug: string; onPick: (s: string) => void; upcoming?: PackEntry }) {
  const play = usePlay(slug);
  const { snapshot, stage } = play;
  const config = upcoming
    ? { ...play.config, name: upcoming.name, tagline: upcoming.blurb, art: PACK_ART[upcoming.tone], accent: PACK_ACCENT[upcoming.tone] }
    : play.config;

  /* `?settle=<requestId>`, the header's Open acquisitions menu sending the
     buyer straight into a decision: once this wallet's open pulls in this
     pool are read, the named one resumes. Once per mount, so a later pull
     on the same page is never hijacked by a stale URL. */
  const settleParam = useSearchParams().get("settle");
  const settled = useRef(false);
  useEffect(() => {
    if (settled.current || settleParam === null || stage !== "idle") return;
    const wanted = play.openPulls.find((r) => String(r.requestId) === settleParam);
    if (!wanted) return;
    settled.current = true;
    void play.resume(wanted);
  }, [settleParam, play.openPulls, stage, play]);
  const [demo, setDemo] = useState<(DemoPull & { odds: string }) | null>(null);
  // The free pull knows its card at once; it is shown after a beat of
  // rattling, the way a real draw keeps you waiting.
  const [demoLanded, setDemoLanded] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [tab, setTab] = useState<Tab>("packs");
  const freePulls = useFreePulls();

  const drawn = play.cards[0];
  const inFlight = stage === "waiting" || stage === "drawn" || stage === "settling" || stage === "settled";
  const ripping = demo !== null || inFlight;
  // What the cert announces: the demo card, or the real one once drawn.
  const card = demo
    ? demoLanded
      ? demo.card
      : null
    : drawn && snapshot && stage !== "waiting"
      ? revealCard(drawn.meta, snapshot.pool.evLamports)
      : null;
  const cert = demo ? demo.cert : drawn ? `Cert #${drawn.position.positionId}` : undefined;
  const odds = demo?.odds ?? (drawn ? formatOdds(drawn.meta.odds) : undefined);

  useEffect(() => {
    if (!demo || demoLanded) return;
    const t = setTimeout(() => setDemoLanded(true), 1300);
    return () => clearTimeout(t);
  }, [demo, demoLanded]);

  const startOver = () => {
    setDemo(null);
    setDemoLanded(false);
    setRevealed(false);
    play.reset();
  };
  const runDemo = () => {
    const live = (snapshot?.cards ?? []).filter((c) => c.status === "active");
    if (!snapshot || live.length === 0) return;
    const pick = live[Math.floor(Math.random() * live.length)];
    play.reset();
    setRevealed(false);
    setDemoLanded(false);
    setDemo({
      card: revealCard(pick, snapshot.pool.evLamports),
      cert: `Cert #${pick.positionId}`,
      odds: formatOdds(pick.odds),
      buybackSol: sol(cashOutPayout(BigInt(pick.backingLamports), snapshot.pool.bidRateBps)),
      at: Date.now(),
    });
  };
  const decideDemo = (exit: "keep" | "buyback") => {
    if (!demo) return;
    const done = { ...demo, exit };
    setDemo(done);
    freePulls.add({ card: done.card, cert: done.cert, buybackSol: done.buybackSol, exit, at: done.at });
  };

  return (
    <Storefront
      config={config}
      snapshot={snapshot}
      error={play.error}
      aside={<SideTabs selected={slug} onSelect={onPick} snapshot={snapshot} locked={ripping} tab={tab} onTab={setTab} />}
      asideWide={tab === "inside"}
      sheet={<BuilderPanel config={config} snapshot={snapshot} />}
      upcoming={!!upcoming}
      stage={
        <>
          <PackRip
            packArt={config.art}
            packName={config.name}
            ripping={ripping}
            card={card}
            cert={cert}
            odds={odds}
            onDone={() => setRevealed(true)}
          />

          {demo && revealed && <DemoChoice pull={demo} onDecide={decideDemo} onAgain={runDemo} />}

          {!ripping && <FreePullHistory list={freePulls.list} />}

          {!demo && drawn && revealed && (
            <ExitChoice
              card={drawn}
              stage={stage}
              settlement={play.settlement}
              error={play.error}
              onKeep={() => void play.settle("keep")}
              onCashOut={() => void play.settle("cashOut")}
              onRelist={(backing) => void play.settle("keepAndRelist", undefined, backing)}
              onAgain={startOver}
            />
          )}
        </>
      }
      shelf={
        ripping ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[12.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
              {demo
                ? upcoming
                  ? "Free pull: a random card from the live LootVault pool, while this pack gets ready for launch. No wallet, no SOL."
                  : "Free pull: a random card from the real pool, same odds as a paid pull. No wallet, no SOL."
                : stage === "waiting"
                  ? "Your pull is on chain. The draw lands in a few seconds and is verifiable."
                  : "Drawn. Decide what happens to the card."}
            </p>
            {(demo ? revealed : stage === "settled") && (
              <button onClick={startOver} className="btn-ghost px-5 py-3 text-[11.5px]">
                {demo ? "Back to the pack" : "Pull again"}
              </button>
            )}
          </div>
        ) : (
          <PullControls play={play} onDemo={runDemo} upcoming={!!upcoming} />
        )
      }
    />
  );
}
