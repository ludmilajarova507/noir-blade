"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { SHOP_INFO } from "@/lib/mock-data";

const NAV_LINKS = [
  { href: "/services", label: "Услуги" },
  { href: "/barbers", label: "Мастера" },
  { href: "/about", label: "О нас" },
  { href: "/contacts", label: "Контакты" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-white/10 bg-[#070605]/85 backdrop-blur-xl py-3"
            : "border-b border-transparent bg-gradient-to-b from-[#050505]/80 to-transparent py-5",
        )}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Left slot — Live status telemetry pill */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-black/40 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6]/80 backdrop-blur-md">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C9A46B] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C9A46B]" />
              </span>
              Открыто · 10:00–22:00
            </span>
          </div>

          {/* Mobile left spacer / quick link */}
          <Link
            href="/"
            className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#EDE6D6] lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs sm:text-[13px] font-medium tracking-[0.34em]">
              <span>NOIR</span>
              <span className="text-[#C9A46B]">&amp;</span>
              <span>BLADE</span>
            </span>
          </Link>

          {/* Right slot — Navigation & CTA */}
          <div className="hidden items-center gap-7 lg:flex">
            <nav aria-label="Основная навигация" className="flex items-center gap-6">
              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-[12px] tracking-[0.14em] uppercase transition-colors",
                      active
                        ? "text-[#C9A46B]"
                        : "text-[#EDE6D6]/75 hover:text-[#EDE6D6]",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/booking"
              className="group inline-flex items-center gap-2 border border-[#C9A46B]/60 bg-[#C9A46B]/10 px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#EDE6D6] transition-all duration-300 hover:border-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]"
            >
              Записаться
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile controls */}
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              href="/booking"
              className="border border-[#C9A46B]/60 bg-[#C9A46B]/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]"
            >
              Запись
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-black/50 text-[#EDE6D6]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505]/98 px-6 pb-10 pt-28 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col border-t border-white/10">
              {[
                { href: "/", label: "Главная" },
                ...NAV_LINKS,
                { href: "/booking", label: "Онлайн-запись" },
                { href: "/tg", label: "Telegram Mini App" },
              ].map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-baseline justify-between border-b border-white/10 py-5 font-serif text-4xl font-light text-[#EDE6D6] transition-colors hover:text-[#C9A46B]"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-[#8E867B]">
                    0{idx + 1}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="space-y-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#8E867B]">
              <p>{SHOP_INFO.address}</p>
              <p className="text-[#EDE6D6]">{SHOP_INFO.phone}</p>
              <p>{SHOP_INFO.hours}</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
