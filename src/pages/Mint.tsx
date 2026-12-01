import { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, Dices, Gift, Layers, Minus, Plus, Sparkles, Vote, Wallet } from "lucide-react";
import { CONFIG } from "../config";
import { ELEMENTS, type Element } from "../data/cards";
import { useVault } from "../lib/vault";
import { rng } from "../lib/random";
import { useToast } from "../components/Toast";
import { useWallet } from "../components/WalletModal";
import { DemoTag, PageHead } from "../components/ui";

const SUPPLY = 2222;
const DIALS = [
  { name: "Gold", c: "#FFB800" },
  { name: "Amethyst", c: "#B14CFF" },
  { name: "Pearl", c: "#F4EEFF" },
  { name: "Obsidian", c: "#2A2236" },
];
const BORDERS = ["Foil", "Prism", "Ember", "Frost"];

interface Pass {
  no: number;
  element: Element;
  dial: (typeof DIALS)[number];
  border: string;
}
function rollPass(seed: number): Pass {
  const r = rng(seed);
  const els = Object.keys(ELEMENTS) as Element[];
  return { no: 1 + Math.floor(r() * SUPPLY), element: els[Math.floor(r() * els.length)], dial: DIALS[Math.floor(r() * DIALS.length)], border: BORDERS[Math.floor(r() * BORDERS.length)] };
}

function PassArt({ p }: { p: Pass }) {
  const el = ELEMENTS[p.element];
  const ring = p.border === "Prism" ? "url(#vp-prism)" : p.border === "Ember" ? "#FF7A3D" : p.border === "Frost" ? "#9CF3FF" : "url(#vp-gold)";
  return (
    <div className="relative w-full overflow-hidden rounded-[22px]" style={{ aspectRatio: "320 / 444", boxShadow: `0 30px 80px -20px ${el.a}88` }}>
      <svg viewBox="0 0 320 444" className="h-full w-full" role="img" aria-label={`Vault Pass #${p.no}`}>
        <defs>
          <linearGradient id="vp-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE08A" />
            <stop offset=".5" stopColor="#FF9A00" />
            <stop offset="1" stopColor="#FFE08A" />
          </linearGradient>
          <linearGradient id="vp-prism" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF7AD9" />
            <stop offset=".33" stopColor="#FFD34E" />
            <stop offset=".66" stopColor="#5EFFC0" />
            <stop offset="1" stopColor="#4EA8FF" />
          </linearGradient>
          <radialGradient id="vp-bg" cx=".5" cy=".4" r=".8">
            <stop offset="0" stopColor={el.a} stopOpacity=".55" />
            <stop offset=".6" stopColor={el.b} />
            <stop offset="1" stopColor="#0B0712" />
          </radialGradient>
        </defs>
        <rect width="320" height="444" rx="22" fill={ring} />
        <rect x="9" y="9" width="302" height="426" rx="16" fill="url(#vp-bg)" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={160} cy={190} r={40 + i * 14} fill="none" stroke="#fff" strokeOpacity={0.05} />
        ))}
        <g transform="translate(160 190)">
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
            <circle r="86" fill="none" stroke={p.dial.c} strokeWidth="6" strokeDasharray="6 10" />
          </motion.g>
          <circle r="70" fill="#0B0712" fillOpacity=".55" stroke={p.dial.c} strokeWidth="5" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return <circle key={i} cx={Math.cos(a) * 56} cy={Math.sin(a) * 56} r="4" fill={p.dial.c} />;
          })}
          <path d="M0 -34V34M-34 0H34" stroke={p.dial.c} strokeWidth="9" strokeLinecap="round" />
          <circle r="13" fill={p.dial.c} />
        </g>
        <text x="160" y="52" textAnchor="middle" fontFamily="'Bricolage Grotesque', sans-serif" fontWeight="800" fontSize="16" letterSpacing="4" fill="#FFB800">
          LOOTVAULT
        </text>
        <text x="160" y="330" textAnchor="middle" fontFamily="'Bricolage Grotesque', sans-serif" fontWeight="800" fontSize="34" fill="#fff">
          VAULT PASS
        </text>
        <text x="160" y="356" textAnchor="middle" fontFamily="'JetBrains Mono', monospace" fontSize="13" fill={el.c}>
          GENESIS · #{String(p.no).padStart(4, "0")} / {SUPPLY.toLocaleString("en-US")}
        </text>
        <text x="160" y="404" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="11" letterSpacing="2" fill="#fff" opacity=".7">
          {el.label.toUpperCase()} · {p.dial.name.toUpperCase()} DIAL · {p.border.toUpperCase()}
        </text>
      </svg>
      <span className="foil foil-idle" style={{ ["--foil-o" as string]: 0.3 }} aria-hidden />
    </div>
  );
}

const PERKS = [
  { icon: Layers, title: "+10% staking yield", body: "On every card you stake, on top of lock boosts." },
  { icon: Gift, title: "A free Gold pack, monthly", body: "Airdropped to each pass for the first twelve months." },
  { icon: Sparkles, title: "First rips on new sets", body: "24-hour early access to every new set drop." },
  { icon: Vote, title: "1.25× holder weight", body: `Counts toward your $${CONFIG.ticker} holder-rewards tier.` },
];

export default function Mint() {
  const vault = useVault();
  const toast = useToast();
  const openWallet = useWallet();
  const [seed, setSeed] = useState(7);
  const [qty, setQty] = useState(1);
  const pass = rollPass(seed);

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Mint" icon={<BadgeCheck className="h-3.5 w-3.5" />} title="Genesis Vault Pass" sub={`${SUPPLY.toLocaleString("en-US")} passes, each with its own dial, element and border. Holders earn more on every stake and get a free pack every month.`} />

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="mx-auto w-full max-w-[380px]">
          <motion.div key={seed} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.5 }} style={{ perspective: 900 }}>
            <PassArt p={pass} />
          </motion.div>
          <button onClick={() => setSeed(Math.floor(Math.random() * 1e9))} className="btn-ghost mt-4 w-full">
            <Dices className="h-4 w-4" /> Preview another pass
          </button>
        </div>

        <div className="space-y-5">
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-extrabold">Mint opens at launch</p>
              <span className="chip">
                <span className="pulse-dot h-2 w-2 rounded-full bg-primary" /> Not live yet
              </span>
            </div>
            <div className="mt-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Minted</span>
                <span className="font-mono font-bold">0 / {SUPPLY.toLocaleString("en-US")}</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/5">
                <div className="h-full w-0 rounded-full bg-gradient-to-r from-primary to-accent" />
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { name: "Holder list", body: `$${CONFIG.ticker} holders above the Collector tier`, when: "Launch day" },
                { name: "Public", body: "Anyone, while supply lasts", when: "Launch day + 24h" },
              ].map((ph) => (
                <div key={ph.name} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                  <p className="font-semibold">{ph.name}</p>
                  <p className="text-xs text-muted">{ph.body}</p>
                  <p className="mt-2 font-mono text-[11px] text-primary">{ph.when}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-1 sm:w-40">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="rounded-lg p-2 hover:bg-white/5" aria-label="Fewer">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-lg font-bold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(3, q + 1))} className="rounded-lg p-2 hover:bg-white/5" aria-label="More">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button onClick={openWallet} className="btn-primary flex-1 !py-3">
                <Wallet className="h-4 w-4" /> Mint {qty} at launch
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">Max 3 per wallet. Price is announced with the launch.</p>
            {CONFIG.DEMO_MODE && (
              <div className="mt-5 flex flex-col gap-3 rounded-xl border border-accent/30 bg-accent/10 p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm">
                  <DemoTag className="mr-2" />
                  {vault.passes > 0 ? `You hold ${vault.passes} demo pass${vault.passes > 1 ? "es" : ""}. The +10% boost is live on your stakes.` : "Try the perks now: add a demo pass to your vault."}
                </p>
                <button
                  onClick={() => {
                    vault.mintPass(qty);
                    toast(`${qty} demo Vault Pass${qty > 1 ? "es" : ""} added`);
                  }}
                  className="btn-accent shrink-0 !py-2"
                >
                  Simulate mint
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PERKS.map((p) => (
              <div key={p.title} className="card p-4">
                <p.icon className="h-5 w-5 text-primary" />
                <p className="mt-3 font-display font-extrabold">{p.title}</p>
                <p className="text-sm text-muted">{p.body}</p>
              </div>
            ))}
          </div>

          <div className="card p-5">
            <p className="font-display font-extrabold">Traits</p>
            <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">Element</p>
                <p className="mt-1">{Object.values(ELEMENTS).map((e) => e.label).join(" · ")}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">Dial</p>
                <p className="mt-1">{DIALS.map((d) => d.name).join(" · ")}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">Border</p>
                <p className="mt-1">{BORDERS.join(" · ")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
