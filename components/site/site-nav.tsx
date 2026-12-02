"use client";

/**
 * The protocol site's bar: full width at the top of the page, then a
 * floating card once you scroll. Logo left, sections in the middle with
 * the Storefront lit up (the no-wallet way in), then the CA, theme, docs
 * and the wallet on the right.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { WalletChip } from "@/components/wallet-chip";
import { CAPill } from "@/components/site/ca";

export const SITE_NAV = [
  ["/explore", "Explore", false],
  ["/manage", "Manage", false],
  ["/create", "Create", false],
  ["/store", "Storefront ↗", true],
] as const;

export const DOCS_URL = "/docs";

export function SiteNav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);

  return (
    <div className="sticky top-0 z-50" style={{ height: 62 }}>
      <header
        className="mx-auto flex items-center gap-3 px-4 transition-all sm:px-6"
        style={{
          height: scrolled ? 60 : 62,
          maxWidth: scrolled ? 1120 : "100%",
          marginTop: scrolled ? 12 : 0,
          background: scrolled ? "color-mix(in srgb, var(--bg) 92%, transparent)" : "var(--bg)",
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: scrolled ? "var(--line)" : "transparent transparent var(--hairline)",
          borderRadius: scrolled ? 4 : 0,
          backdropFilter: "blur(12px)",
          transitionDuration: "var(--dur-slow)",
          transitionTimingFunction: "var(--ease)",
        }}
      >
        <Link href="/" className="flex shrink-0 items-center" aria-label="LootVault home">
          <Logo />
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex" aria-label="Main">
          {SITE_NAV.map(([href, label, store]) => {
            const on = path === href;
            if (store)
              return (
                <Link key={href} href={href} className="store-cta ml-2" title="Pull a pack, no wallet needed to look around">
                  Storefront <span className="store-tag">No wallet</span> <span aria-hidden>↗</span>
                </Link>
              );
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className="flex h-8 items-center rounded-[3px] px-3 text-[13.5px] font-medium transition-colors hover:text-[var(--text)]"
                style={{ color: on ? "var(--text)" : "var(--muted)", background: on ? "var(--backdrop)" : undefined }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* wrappers own visibility: .store-cta and .btn-corner set their own display */}
          <span className="md:hidden">
            <Link href="/store" className="store-cta">
              Storefront
            </Link>
          </span>
          {!scrolled && <CAPill />}
          <ThemeToggle />
          <span className="hidden sm:block">
            <a href={DOCS_URL} className="btn-corner px-4 py-[9px] text-[11px] leading-none sm:inline-flex">
              <span className="c c-tl" aria-hidden />
              <span className="c c-tr" aria-hidden />
              <span className="c c-bl" aria-hidden />
              <span className="c c-br" aria-hidden />
              Docs
            </a>
          </span>
          <WalletChip />
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className="flex size-8 items-center justify-center md:hidden"
            style={{ color: "var(--muted)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </header>
      {open && (
        <nav className="mx-3 mt-2 flex flex-col p-2 md:hidden" style={{ background: "var(--surface)", border: "1px solid var(--line)" }} aria-label="Mobile">
          {SITE_NAV.map(([href, label]) => (
            <Link key={href} href={href} className="px-3 py-3 text-[15px]" style={{ color: path === href ? "var(--text)" : "var(--muted)" }}>
              {label}
            </Link>
          ))}
          <a href={DOCS_URL} className="px-3 py-3 text-[15px]" style={{ color: "var(--muted)" }}>
            Docs ↗
          </a>
        </nav>
      )}
    </div>
  );
}
