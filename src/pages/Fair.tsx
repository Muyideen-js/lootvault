import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, KeyRound, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { RARITIES, RARITY_META } from "../data/cards";
import { TIERS, TIER_BY_ID, type TierId } from "../data/tiers";
import { drawFrom, GRADE_LABEL } from "../lib/gacha";
import { floatsOf, hmacHex, sha256Hex } from "../lib/fair";
import { useVault } from "../lib/vault";
import { money } from "../lib/format";
import { FoilCard } from "../components/CardArt";
import { useToast } from "../components/Toast";
import { PageHead, RarityPill } from "../components/ui";

const isTier = (t: string | null): t is TierId => !!t && t in TIER_BY_ID;

function OddsBar({ tier, roll }: { tier: TierId; roll: number | null }) {
  const t = TIER_BY_ID[tier];
  return (
    <div>
      <div className="relative flex h-6 overflow-hidden rounded-lg">
        {RARITIES.map((r) => (
          <div key={r} className="h-full" style={{ width: `${t.odds[r]}%`, background: RARITY_META[r].color, opacity: 0.85 }} title={`${RARITY_META[r].label} ${t.odds[r]}%`} />
        ))}
        {roll !== null && (
          <motion.span initial={{ left: "0%" }} animate={{ left: `${roll * 100}%` }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_12px_white]" />
        )}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
        <span>0.0</span>
        <span>Common → Legendary</span>
        <span>1.0</span>
      </div>
    </div>
  );
}

export default function Fair() {
  const vault = useVault();
  const toast = useToast();
  const [params] = useSearchParams();
  const qHash = params.get("hash") ?? "";
  const known = [vault.seed, ...vault.oldSeeds].find((s) => s.hash === qHash);
  const revealedForQuery = known && known !== vault.seed ? known.server : "";

  const [server, setServer] = useState(revealedForQuery);
  const [client, setClient] = useState(params.get("client") ?? vault.seed.client);
  const [nonce, setNonce] = useState(params.get("nonce") ?? "1");
  const [tier, setTier] = useState<TierId>(() => (isTier(params.get("tier")) ? (params.get("tier") as TierId) : "gold"));
  const [expectHash, setExpectHash] = useState(qHash);
  const [newClient, setNewClient] = useState(vault.seed.client);
  const [checked, setChecked] = useState(false);

  const n = parseInt(nonce, 10);
  const valid = server.trim().length > 0 && client.trim().length > 0 && Number.isFinite(n) && n > 0;
  const result = useMemo(() => {
    if (!valid) return null;
    const digest = hmacHex(server.trim(), `${client.trim()}:${n}`);
    return { digest, floats: floatsOf(digest), draw: drawFrom(tier, server.trim(), client.trim(), n), hashOk: expectHash ? sha256Hex(server.trim()) === expectHash.trim() : null };
  }, [valid, server, client, n, tier, expectHash]);

  useEffect(() => setChecked(false), [result?.digest, tier]);
  const qIsActive = !!qHash && qHash === vault.seed.hash;

  return (
    <div className="container-x pt-10">
      <PageHead eyebrow="Provably fair" icon={<ShieldCheck className="h-3.5 w-3.5" />} title="Don't trust the vault. Verify it." sub="Every pull is decided by a server seed committed before you open, your own client seed and a nonce. Rotate the seed and recompute any pull yourself, right here in your browser." />

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["1 · Commit", "Before your first pull you see SHA-256(server seed). The seed itself stays hidden, so it can't be changed after the fact."],
          ["2 · Combine", "Each pull computes HMAC-SHA256(server seed, client seed:nonce). The first 4 bytes pick rarity on the tier's odds table, the next pick card, value and grade."],
          ["3 · Reveal", "Rotate your seed and the old server seed is revealed. Hash it and compare, then recompute every pull it made."],
        ].map(([t, b]) => (
          <div key={t} className="card p-5">
            <p className="font-display text-lg font-extrabold">{t}</p>
            <p className="mt-1 text-sm text-muted">{b}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        {/* Seeds */}
        <div className="space-y-5">
          <div className="card p-5">
            <p className="flex items-center gap-2 font-display text-lg font-extrabold">
              <KeyRound className="h-5 w-5 text-primary" /> Your active seed pair
            </p>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Server seed hash (committed)</dt>
                <dd className="mt-1 break-all rounded-lg bg-bg/60 p-2 font-mono text-xs">{vault.seed.hash}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Client seed</dt>
                <dd className="mt-1 flex gap-2">
                  <input value={newClient} onChange={(e) => setNewClient(e.target.value)} className="input font-mono !text-xs" aria-label="Client seed" maxLength={32} />
                  <button
                    disabled={!newClient.trim() || newClient.trim() === vault.seed.client}
                    onClick={() => {
                      vault.setClientSeed(newClient.trim());
                      toast("Client seed saved, server seed rotated");
                    }}
                    className="btn-ghost shrink-0"
                  >
                    Save
                  </button>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-xs text-muted">Pulls on this pair</dt>
                <dd className="font-mono">{vault.seed.nonce}</dd>
              </div>
            </dl>
            <button
              onClick={() => {
                vault.rotateSeed();
                toast("Server seed revealed and rotated");
              }}
              className="btn-primary mt-4 w-full"
            >
              <RefreshCw className="h-4 w-4" /> Rotate & reveal server seed
            </button>
          </div>

          <div className="card p-5">
            <p className="font-display text-lg font-extrabold">Revealed seeds</p>
            {vault.oldSeeds.length === 0 ? (
              <p className="mt-2 text-sm text-muted">None yet. Rotate your seed to reveal it, then verify the pulls it made.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {vault.oldSeeds.map((s) => (
                  <li key={s.hash} className="rounded-xl border border-white/[0.07] p-3 text-xs">
                    <p className="truncate font-mono text-muted">hash {s.hash}</p>
                    <p className="truncate font-mono">seed {s.server}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-muted">
                        client {s.client} · {s.nonce} pull{s.nonce === 1 ? "" : "s"}
                      </span>
                      <button
                        onClick={() => {
                          setServer(s.server);
                          setClient(s.client);
                          setExpectHash(s.hash);
                          setNonce(String(Math.max(1, s.nonce)));
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        Load
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Verifier */}
        <div className="card p-5 sm:p-6">
          <p className="font-display text-xl font-extrabold">Verifier</p>
          {qIsActive && (
            <div className="mt-3 rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm">
              This pull used your <span className="font-semibold">active</span> seed, so its server seed is still hidden. Rotate it (left) to reveal the seed, then load it under Revealed seeds.
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="text-xs text-muted">Server seed (revealed)</span>
              <input value={server} onChange={(e) => setServer(e.target.value)} placeholder="Paste a revealed server seed" className="input mt-1 font-mono !text-xs" />
            </label>
            <label className="sm:col-span-2">
              <span className="text-xs text-muted">Expected hash (optional)</span>
              <input value={expectHash} onChange={(e) => setExpectHash(e.target.value)} placeholder="SHA-256 shown before the pull" className="input mt-1 font-mono !text-xs" />
            </label>
            <label>
              <span className="text-xs text-muted">Client seed</span>
              <input value={client} onChange={(e) => setClient(e.target.value)} className="input mt-1 font-mono !text-xs" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="text-xs text-muted">Nonce</span>
                <input value={nonce} onChange={(e) => setNonce(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="input mt-1 font-mono !text-xs" />
              </label>
              <label>
                <span className="text-xs text-muted">Tier</span>
                <select value={tier} onChange={(e) => setTier(e.target.value as TierId)} className="input mt-1 !text-xs">
                  {TIERS.map((t) => (
                    <option key={t.id} value={t.id} className="bg-surface">
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {result ? (
            <div className="mt-5 space-y-4">
              {result.hashOk !== null && (
                <p className={`flex items-center gap-2 text-sm font-semibold ${result.hashOk ? "text-up" : "text-down"}`}>
                  {result.hashOk ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {result.hashOk ? "Server seed matches the committed hash" : "Hash mismatch: this seed is not the one committed"}
                </p>
              )}
              <div className="rounded-xl bg-bg/60 p-3 font-mono text-[11px]">
                <p className="text-muted">HMAC-SHA256</p>
                <p className="break-all">{result.digest}</p>
                <p className="mt-2 text-muted">
                  rarity roll {result.floats[0].toFixed(6)} · card {result.floats[1].toFixed(4)} · value {result.floats[2].toFixed(4)} · grade {result.floats[3].toFixed(4)}
                </p>
              </div>
              <OddsBar tier={tier} roll={checked ? result.floats[0] : null} />
              {checked ? (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 rounded-xl border border-white/[0.07] p-3">
                  <FoilCard cardId={result.draw.card.id} tier={tier} width={86} tilt={false} />
                  <div className="min-w-0">
                    <RarityPill r={result.draw.rarity} />
                    <p className="mt-1 truncate font-display text-lg font-extrabold">{result.draw.card.name}</p>
                    <p className="text-sm text-muted">
                      VG {result.draw.grade} · {GRADE_LABEL[result.draw.grade]} · <span className="font-mono text-ink">{money(result.draw.value)}</span>
                    </p>
                  </div>
                </motion.div>
              ) : (
                <button
                  onClick={() => {
                    setChecked(true);
                    vault.markVerified();
                  }}
                  className="btn-primary w-full"
                >
                  <ShieldCheck className="h-4 w-4" /> Recompute this pull
                </button>
              )}
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted">Enter a revealed server seed, client seed and nonce to recompute a pull.</p>
          )}
        </div>
      </div>
    </div>
  );
}
