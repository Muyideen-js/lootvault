import Link from "next/link";

import { Logo } from "@/components/logo";
import { PROGRAM_ID } from "@/lib/gacha/program";
import { DOCS_URL } from "@/components/site/site-nav";

const PROGRAM = PROGRAM_ID.toBase58();
const SOLSCAN = `https://solscan.io/account/${PROGRAM}`;

const NAVIGATION = [
  ["/", "Home"],
  ["/explore", "Explore"],
  ["/create", "Create"],
  ["/manage", "Manage"],
  [DOCS_URL, "Docs"],
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
] as const;

const ELSEWHERE = [
  ["https://x.com/", "X"],
  ["/store", "Storefront"],
  ["https://github.com/willmexi/opengacha", "GitHub"],
  [SOLSCAN, "Solscan"],
] as const;

const ext = (href: string) => href.startsWith("http");

/** Giant outline wordmark, then the drafting-frame footer. */
export function SiteFooter() {
  return (
    <footer className="mt-24">
      <div className="overflow-hidden" aria-hidden>
        <svg viewBox="0 0 1440 120" className="block w-full" preserveAspectRatio="xMidYMax slice">
          <text
            x="720"
            y="150"
            textAnchor="middle"
            fontFamily="var(--font-sans), Arial, sans-serif"
            fontWeight="800"
            fontSize="205"
            letterSpacing="2"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.2"
          >
            LOOTVAULT
          </text>
        </svg>
      </div>
      <div style={{ borderTop: "1px solid var(--hairline)" }}>
        <div className="mx-auto max-w-[1200px] px-6 sm:px-12" style={{ borderInline: "1px dashed var(--line)" }}>
          <div className="flex flex-col gap-10 py-12 md:flex-row md:justify-between">
            <div>
              <Logo />
              <p className="m-0 mt-4 text-[14px]">Gacha shops for any collectible.</p>
              <a href={SOLSCAN} target="_blank" rel="noreferrer" className="figure mt-4 block text-[12px]" style={{ color: "var(--muted)" }}>
                program · {PROGRAM.slice(0, 4)}…{PROGRAM.slice(-4)}
              </a>
              <a href="https://x.com/" target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 text-[12.5px]" style={{ color: "var(--muted)" }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                @lootvault
              </a>
            </div>
            <div className="flex gap-16">
              {[
                ["Navigation", NAVIGATION],
                ["Elsewhere", ELSEWHERE],
              ].map(([title, links]) => (
                <div key={title as string}>
                  <p className="label m-0">{title as string}</p>
                  <ul className="m-0 mt-4 flex list-none flex-col gap-2.5 p-0">
                    {(links as readonly (readonly [string, string])[]).map(([href, label]) => (
                      <li key={label}>
                        {ext(href) ? (
                          <a href={href} target="_blank" rel="noreferrer" className="text-[13.5px] transition-colors hover:text-[var(--accent)]" style={{ color: "var(--value)" }}>
                            {label}
                            {title === "Elsewhere" ? " ↗" : ""}
                          </a>
                        ) : (
                          <Link href={href} className="text-[13.5px] transition-colors hover:text-[var(--accent)]" style={{ color: "var(--value)" }}>
                            {label}
                            {title === "Elsewhere" ? " ↗" : ""}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 pb-8 pt-2 text-[11.5px] sm:flex-row sm:justify-between" style={{ color: "var(--muted)" }}>
            <span>© {new Date().getFullYear()} LootVault. All rights reserved.</span>
            <span>
              <Link href="/terms" className="hover:underline">
                Terms of Service
              </Link>{" "}
              ·{" "}
              <Link href="/privacy" className="hover:underline">
                Privacy Policy
              </Link>{" "}
              · VRF-provable · split enforced on chain
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
