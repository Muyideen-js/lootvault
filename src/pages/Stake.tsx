import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BadgeCheck, Clock, Layers, Lock, Unlock } from "lucide-react";
import { CONFIG } from "../config";
import { CARD_BY_ID, RARITIES, RARITY_META, type Rarity } from "../data/cards";
import { LOCKS, PASS_BOOST, STAKE_APY, rewardOf, unlockAt, useVault, type LockId } from "../lib/vault";
import { money } from "../lib/format";
import { useNow } from "../lib/useNow";
import { cardUrl } from "../components/CardArt";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { DemoTag, PageHead, Stat, TierPill } from "../components/ui";

const LOCK_IDS = Object.keys(LOCKS) as LockId[];
const LOCK_COLORS: Record<LockId, string> = { flex: "#A9B1C2", d30: "#FFB800", d90: "#B14CFF" };

function Calculator({ pass }: { pass: boolean }) {
  const [rarity, setRarity] = useState<Rarity>("epic");
  const [value, setValue] = useState(250);
  const data = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const d = i * 30;
        const row: Record<string, number> = { day: d };
        LOCK_IDS.forEach((l) => {
          row[l] = Math.round(((value * STAKE_APY[rarity]) / 100) * LOCKS[l].boost * (pass ? 1 + PASS_BOOST : 1) * (d / 365) * 100) / 100;
        });
        return row;
      }),
    [rarity, value, pass],
  );
  return (
    <div className="card p-5 sm:p-6">
      <p className="font-display text-xl font-extrabold">Yield calculator</p>
      <p className="text-sm text-muted">Projected rewards for one card over a year, by lock.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Rarity</p>
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02] p-1">
            {RARITIES.map((r) => (
              <button key={r} onClick={() => setRarity(r)} className={`seg shrink-0 ${rarity === r ? "seg-on" : ""}`}>
                {RARITY_META[r].short}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
            Card value <span className="font-mono text-ink">{money(value)}</span>
          </p>
          <input type="range" min={5} max={5000} step={5} value={value} onChange={(e) => setValue(+e.target.value)} className="range w-full bg-white/10" aria-label="Card value" />
        </div>
      </div>
      <div className="mt-5 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
            <defs>
              {LOCK_IDS.map((l) => (
                <linearGradient key={l} id={`sg-${l}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={LOCK_COLORS[l]} stopOpacity={0.35} />
                  <stop offset="1" stopColor={LOCK_COLORS[l]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="day" tickFormatter={(d: number) => `${d}d`} tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={(v: number) => `$${v}`} tick={{ fill: CONFIG.colors.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: CONFIG.colors.surface, border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, fontSize: 12 }}
              labelFormatter={(d: number) => `Day ${d}`}
              formatter={(v: number, k: string) => [money(v), LOCKS[k as LockId].label]}
            />
            {LOCK_IDS.map((l) => (
              <Area key={l} type="monotone" dataKey={l} stroke={LOCK_COLORS[l]} strokeWidth={2} fill={`url(#sg-${l})`} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {LOCK_IDS.map((l) => (
          <div key={l} className="rounded-xl bg-white/[0.03] px-2 py-2">
            <p className="text-[11px] text-muted">{LOCKS[l].label}</p>
            <p className="font-mono text-sm font-bold" style={{ color: LOCK_COLORS[l] }}>
              {money(data[12][l])}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Stake() {
  const vault = useVault();
  const toast = useToast();
  const openWallet = useWallet();
  const now = useNow(250);
  const [lock, setLock] = useState<LockId>("flex");
  const pass = vault.passes > 0;
  const staked = vault.binder.filter((o) => o.stake);
  const idle = vault.binder.filter((o) => !o.stake && !o.list);
  const pending = staked.reduce((a, o) => a + rewardOf(o, vault.passes, now), 0);
  const stakedValue = staked.reduce((a, o) => a + o.value, 0);
  const perDay = staked.reduce((a, o) => a + (o.value * (STAKE_APY[CARD_BY_ID[o.cardId].rarity] / 100) * LOCKS[o.stake!.lock].boost * (pass ? 1 + PASS_BOOST : 1)) / 365, 0);
  const guard = (fn: () => void) => () => (CONFIG.DEMO_MODE ? fn() : openWallet());

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Stake" icon={<Layers className="h-3.5 w-3.5" />} title="Put your cards to work" sub={`Staked cards earn yield by rarity, paid in $${CONFIG.ticker} at launch. Lock for a boost; Vault Pass holders earn 10% more.`}>
        <span className="chip self-start md:self-auto">
          <Clock className="h-3.5 w-3.5 text-primary" /> Demo clock: 1 second = 1 day <DemoTag />
        </span>
      </PageHead>

      {/* APY by rarity */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {RARITIES.map((r) => (
          <div key={r} className="card relative overflow-hidden p-4 text-center">
            <div className="pointer-events-none absolute inset-x-0 -top-10 mx-auto h-20 w-20 rounded-full opacity-40 blur-2xl" style={{ background: RARITY_META[r].color }} />
            <p className="relative text-xs font-bold uppercase tracking-wider" style={{ color: RARITY_META[r].color }}>
              {RARITY_META[r].label}
            </p>
            <p className="relative mt-1 font-display text-3xl font-extrabold">{STAKE_APY[r]}%</p>
            <p className="relative text-[11px] text-muted">base APY</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {LOCK_IDS.map((l) => (
          <span key={l} className="chip">
            {l === "flex" ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />} {LOCKS[l].label}: {LOCKS[l].boost}×
          </span>
        ))}
        <span className={`chip ${pass ? "!border-primary/40 !text-primary" : ""}`}>
          <BadgeCheck className="h-3 w-3" /> Vault Pass: +{PASS_BOOST * 100}% {pass ? "(active)" : ""}
        </span>
        <span className="chip">APYs are design placeholders</span>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Cards staked" value={staked.length} sub={`${idle.length} more ready to stake`} />
        <Stat label="Staked value" value={money(stakedValue)} />
        <Stat label="Earning per day" value={money(perDay)} sub="per demo second" />
        <div className="card flex flex-col justify-between p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">Unclaimed rewards</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-primary sm:text-3xl">${pending.toFixed(4)}</p>
          <button
            disabled={pending < 0.0001}
            onClick={guard(() => {
              vault.claimAll();
              toast(`Claimed ${money(pending)} to demo credits`);
            })}
            className="btn-primary mt-3 !py-2"
          >
            Claim all
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-5">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <p className="font-display text-lg font-extrabold">Staked</p>
              <span className="font-mono text-xs text-muted">{staked.length} cards</span>
            </div>
            {staked.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">Nothing staked yet. Pick a card below.</p>
            ) : (
              <ul className="divide-y divide-white/[0.05]">
                {staked.map((o) => {
                  const c = CARD_BY_ID[o.cardId];
                  const left = unlockAt(o) - now;
                  return (
                    <li key={o.uid} className="flex items-center gap-3 px-5 py-3">
                      <img src={cardUrl(c)} alt="" className="h-14 w-10 shrink-0 rounded" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{c.name}</p>
                        <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                          <span style={{ color: RARITY_META[c.rarity].color }}>{STAKE_APY[c.rarity]}% APY</span>· {LOCKS[o.stake!.lock].label} · {money(o.value)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-bold tabular-nums text-primary">+${rewardOf(o, vault.passes, now).toFixed(4)}</p>
                        {left > 0 ? (
                          <p className="text-[11px] text-muted">unlocks in {Math.ceil(left / 1000)}d</p>
                        ) : (
                          <button onClick={guard(() => vault.unstake(o.uid))} className="text-[11px] font-semibold text-accent hover:underline">
                            Unstake
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-display text-lg font-extrabold">Ready to stake</p>
              <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1" role="group" aria-label="Lock for new stakes">
                {LOCK_IDS.map((l) => (
                  <button key={l} onClick={() => setLock(l)} className={`seg ${lock === l ? "seg-on" : ""}`} aria-pressed={lock === l}>
                    {l === "flex" ? "Flex" : l === "d30" ? "30d" : "90d"} · {LOCKS[l].boost}×
                  </button>
                ))}
              </div>
            </div>
            {idle.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted">
                No idle cards.{" "}
                <Link to="/open" className="font-semibold text-primary hover:underline">
                  Open a pack
                </Link>{" "}
                to get more.
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.05]">
                {idle.map((o) => {
                  const c = CARD_BY_ID[o.cardId];
                  const apy = STAKE_APY[c.rarity] * LOCKS[lock].boost * (pass ? 1 + PASS_BOOST : 1);
                  return (
                    <li key={o.uid} className="flex items-center gap-3 px-5 py-3">
                      <img src={cardUrl(c)} alt="" className="h-14 w-10 shrink-0 rounded" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{c.name}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                          <TierPill t={o.tier} /> {money(o.value)} · <span style={{ color: RARITY_META[c.rarity].color }}>{apy.toFixed(1)}% APY</span>
                        </div>
                      </div>
                      <button
                        onClick={guard(() => {
                          vault.stake(o.uid, lock);
                          toast(`${c.name} staked · ${LOCKS[lock].label}`);
                        })}
                        className="btn-accent shrink-0 !px-3 !py-2 text-xs"
                      >
                        Stake
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        <div className="space-y-5">
          <Calculator pass={pass} />
          {!pass && (
            <Link to="/mint" className="card block p-5 transition hover:border-primary/40">
              <p className="flex items-center gap-2 font-display font-extrabold">
                <BadgeCheck className="h-5 w-5 text-primary" /> Boost every stake by 10%
              </p>
              <p className="mt-1 text-sm text-muted">Hold a Genesis Vault Pass and every card you stake earns more. Preview the mint →</p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
