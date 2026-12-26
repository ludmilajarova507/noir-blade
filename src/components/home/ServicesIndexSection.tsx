"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ServiceItem } from "@/lib/types";
import { cn, formatDuration, formatPrice } from "@/lib/utils";

interface ServicesIndexSectionProps {
  services: ServiceItem[];
}

export function ServicesIndexSection({ services }: ServicesIndexSectionProps) {
  const featured = services.filter((s) => s.featured);
  const list = featured.length > 0 ? featured : services.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = list[activeIndex] ?? list[0];
  if (!current) return null;

  return (
    <section
      id="services"
      className="relative border-b border-white/10 bg-[#080706] py-24 text-[#EDE6D6] sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section index header */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ I — ПРЕЙСКУРАНТ И РИТУАЛЫ
            </p>
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[0.98] tracking-[-0.025em]">
              Точный <span className="italic text-[#C9A46B]">инструмент</span>, ясная цена.
            </h2>
          </div>

          <Link
            href="/services"
            className="group inline-flex w-fit items-center gap-2 border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
          >
            Все {services.length} услуг
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Vinyl-inspired split numbered list + right framed preview */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="border-t border-white/10">
              {list.map((service, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "group flex w-full items-center justify-between gap-4 border-b border-white/10 py-6 text-left transition-all duration-300",
                      active ? "bg-white/[0.03] px-4 sm:px-5" : "px-1 hover:bg-white/[0.02] hover:px-3",
                    )}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-7">
                      <span
                        className={cn(
                          "font-mono text-xs tracking-[0.12em] transition-colors",
                          active ? "text-[#C9A46B]" : "text-[#8E867B]",
                        )}
                      >
                        {service.index}
                      </span>
                      <div>
                        <p
                          className={cn(
                            "font-serif text-2xl font-light tracking-[-0.015em] transition-colors sm:text-3xl",
                            active ? "text-[#EDE6D6]" : "text-[#EDE6D6]/75 group-hover:text-[#EDE6D6]",
                          )}
                        >
                          {service.name}
                        </p>
                        <p className="mt-1 font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                          {service.categoryLabel} · {formatDuration(service.durationMinutes)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-sm text-[#EDE6D6] sm:text-base">
                        {formatPrice(service.priceRub)}
                      </span>
                      <span
                        className={cn(
                          "hidden h-8 w-8 items-center justify-center border transition-all duration-300 sm:inline-flex",
                          active
                            ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                            : "border-white/15 text-[#8E867B]",
                        )}
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right visual preview panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="reticle-frame relative overflow-hidden border border-white/12 bg-[#0E0C0A]">
              <span className="reticle-corner reticle-tl" />
              <span className="reticle-corner reticle-tr" />
              <span className="reticle-corner reticle-bl" />
              <span className="reticle-corner reticle-br" />

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.id}
                    src={current.imageUrl}
                    alt={current.name}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0C0A] via-transparent to-black/25" />
                <div className="absolute left-4 top-4 border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B] backdrop-blur-md">
                  {current.index} / {current.categoryLabel}
                </div>
              </div>

              <div className="space-y-5 p-6 sm:p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl font-light text-[#EDE6D6]">
                    {current.name}
                  </h3>
                  <span className="font-mono text-lg text-[#C9A46B]">
                    {formatPrice(current.priceRub)}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#EDE6D6]/72">
                  {current.description}
                </p>

                <ul className="space-y-2 border-t border-white/10 pt-4 text-xs text-[#EDE6D6]/75">
                  {current.included.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A46B]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/booking?service=${current.slug}`}
                  className="group flex w-full items-center justify-center gap-2 bg-[#EDE6D6] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#C9A46B]"
                >
                  Записаться на эту услугу
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
