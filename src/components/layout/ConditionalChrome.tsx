"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function ConditionalChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isMiniApp = pathname === "/tg" || pathname.startsWith("/tg/");

  if (isMiniApp) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
