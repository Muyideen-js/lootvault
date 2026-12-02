import { CABlock } from "@/components/site/ca";
import { TypeHeading } from "@/components/site/type-heading";
import { TOKEN, TOKEN_CHAIN } from "@/lib/token";

/**
 * The home page's token section, in the drafting frame: the facts as a
 * ruled list, the allocation and fee split as bars, the contract address.
 */
export function TokenSection() {
  const T = `$${TOKEN.ticker}`;
  const facts: [string, string][] = [
    ["Name", "LootVault"],
    ["Ticker", T],
    ["Chain", TOKEN_CHAIN.name],
    ["Total supply", TOKEN.totalSupply.toLocaleString("en-US")],
    ["Launch", TOKEN.launchType],
    ["Team allocation", TOKEN.teamAllocation],
    ["Buy / sell tax", TOKEN.buySellTax],
  ];
  return (
    <section className="grid gap-10 px-10 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <TypeHeading text={`${T} on ${TOKEN_CHAIN.name}.`} speed={36} className="heading m-0 text-[28px]" />
        <p className="m-0 mt-4 max-w-[460px] text-[14px] leading-[1.75]" style={{ color: "var(--muted)" }}>
          The LootVault token. {TOKEN.launchType} on {TOKEN_CHAIN.name}, no presale, no team allocation. The figures are launch parameters, final at launch.
        </p>
        <dl className="m-0 mt-8 flex flex-col gap-3">
          {facts.map(([k, v]) => (
            <div key={k} className="flex items-baseline gap-3">
              <dt className="label">{k}</dt>
              <span className="flex-1" style={{ borderBottom: "1px dotted var(--line)" }} />
              <dd className="label m-0" style={{ color: "var(--value)" }}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <div className="flex justify-between">
            <span className="label">Allocation</span>
            <span className="label" style={{ color: "var(--value)" }}>
              100%
            </span>
          </div>
          <div className="mt-3 flex h-[30px]">
            {TOKEN.allocation.map((a) => (
              <span key={a.label} className="label flex items-center px-4" style={{ width: `${a.pct}%`, background: "var(--accent-lit)", color: "var(--bg)" }}>
                {a.label} · {a.pct}%
              </span>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Fee split</span>
          <div className="mt-3 flex flex-col gap-2">
            {TOKEN.feeSplit.map((f, i) => (
              <div key={f.label} className="flex items-center gap-3">
                <span className="label w-[130px] shrink-0">{f.label}</span>
                <span className="relative h-[8px] flex-1" style={{ background: "var(--well)" }}>
                  <span
                    className="absolute inset-y-0 left-0"
                    style={{
                      width: `${f.pct}%`,
                      background: i === 0 ? "var(--accent)" : "repeating-linear-gradient(135deg, var(--accent) 0 4px, transparent 4px 7px)",
                    }}
                  />
                </span>
                <span className="figure w-[36px] text-right text-[12px]" style={{ color: "var(--value)" }}>
                  {f.pct}%
                </span>
              </div>
            ))}
          </div>
        </div>
        <CABlock />
        <p className="label m-0" style={{ lineHeight: 1.7 }}>
          Token parameters are placeholders until launch · the storefront runs on Solana devnet until launch
        </p>
      </div>
    </section>
  );
}
