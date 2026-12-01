"use client";

/**
 * Two faces, one app: the protocol site (home, explore, create, manage)
 * wears the site bar and footer; the storefront screens keep the
 * storefront's own header, untouched.
 */

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { SiteNav } from "@/components/site/site-nav";
import { SiteFooter } from "@/components/site/site-footer";

const STOREFRONT = ["/store", "/packs", "/spinner", "/profile"];

export function Chrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  const store = STOREFRONT.some((p) => path === p || path.startsWith(`${p}/`));
  if (store)
    return (
      <>
        <SiteHeader />
        {children}
      </>
    );
  return (
    <>
      <SiteNav />
      {children}
      <SiteFooter />
    </>
  );
}
