import { AnimatePresence, motion } from "framer-motion";
import { RARITY_META } from "../data/cards";
import { TIER_BY_ID } from "../data/tiers";
import { useLive, type FeedItem } from "../lib/live";
import { ago, money } from "../lib/format";
import { useNow } from "../lib/useNow";
import { cardUrl } from "./CardArt";
import { CARD_BY_ID } from "../data/cards";
import { LiveDot } from "./ui";

/** Scrolling marquee of recent pulls, under the hero. */
export function LiveTicker() {
  const { feed } = useLive();
  const items = feed.slice(0, 14);
  return (
    <div className="mask-x overflow-hidden border-y border-white/[0.06] bg-surface/50 py-3">
      <div className="flex w-max animate-marquee gap-8 pr-8 hover:[animation-play-state:paused]">
        {[...items, ...items].map((f, i) => (
          <span key={`${f.id}-${i}`} className="flex shrink-0 items-center gap-2 text-sm">
            <span className="font-mono text-xs text-muted">{f.wallet}</span>
            <span className="text-muted">pulled</span>
            <span className="font-semibold" style={{ color: RARITY_META[f.rarity].color }}>
              {f.card.name}
            </span>
            <span className="text-muted">from {TIER_BY_ID[f.tier].name}</span>
            <span className="font-mono text-xs font-bold text-primary">{money(f.value)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Row({ f, now }: { f: FeedItem; now: number }) {
  const m = RARITY_META[f.rarity];
  return (
    <motion.li
      layout
      initial={{ y: -12, backgroundColor: `${m.color}22` }}
      animate={{ y: 0, backgroundColor: "rgba(0,0,0,0)" }}
      transition={{ duration: 0.6 }}
      className="flex items-center gap-3 px-4 py-2.5"
    >
      <img src={cardUrl(CARD_BY_ID[f.card.id])} alt="" className="h-11 w-8 shrink-0 rounded" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">
          <span className="font-semibold" style={{ color: m.color }}>
            {f.card.name}
          </span>{" "}
          <span className="text-muted">· VG {f.grade}</span>
        </p>
        <p className="truncate font-mono text-[11px] text-muted">
          {f.wallet} · {TIER_BY_ID[f.tier].name} · {f.exit}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-mono text-sm font-bold">{money(f.value)}</p>
        <p className="text-[11px] text-muted">{ago(f.at, now)}</p>
      </div>
    </motion.li>
  );
}

export function PullFeed({ limit = 8, title = "Live pulls" }: { limit?: number; title?: string }) {
  const { feed } = useLive();
  const now = useNow(1000);
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <p className="flex items-center gap-2 font-display font-extrabold">
          <LiveDot /> {title}
        </p>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Demo activity</span>
      </div>
      <ul className="divide-y divide-white/[0.04]">
        <AnimatePresence initial={false}>
          {feed.slice(0, limit).map((f) => (
            <Row key={f.id} f={f} now={now} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
