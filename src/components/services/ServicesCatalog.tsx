"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SERVICE_CATEGORIES } from "@/lib/mock-data";
import { cn, formatDuration, formatPrice } from "@/lib/utils";
import type { BarberProfile, ServiceCategorySlug, ServiceItem } from "@/lib/types";

interface ServicesCatalogProps {
  services: ServiceItem[];
  barbers: BarberProfile[];
}

export function ServicesCatalog({ services, barbers }: ServicesCatalogProps) {
  const [category, setCategory] = useState<ServiceCategorySlug | "all">("all");

  const filtered =
    category === "all"
      ? services
      : services.filter((service) => service.category === category);

  return (
    <div className="space-y-12">
      {/* Recent.design inspired floating pill filter rail */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-8">
        {SERVICE_CATEGORIES.map((cat) => {
          const active = category === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={cn(
                "relative px-5 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors",
                active
                  ? "text-[#050505]"
                  : "border border-white/12 text-[#EDE6D6]/75 hover:border-[#C9A46B]/60 hover:text-[#EDE6D6]",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="service-filter-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 bg-[#C9A46B]"
                />
              ) : null}
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grid of service cards */}
      <motion.div layout className="grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((service) => {
            const matchingBarbers = barbers.filter((b) =>
              b.servicesPricing.some((p) => p.serviceSlug === service.slug),
            );
            return (
              <motion.article
                key={service.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="group flex flex-col justify-between border border-white/12 bg-[#0B0A09] transition-colors hover:border-[#C9A46B]/50"
              >
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-black">
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-black/25" />
                    <div className="absolute left-4 top-4 border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B] backdrop-blur-md">
                      {service.index} · {service.categoryLabel}
                    </div>
                  </div>

                  <div className="space-y-4 p-6 sm:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                        {service.name}
                      </h2>
                      <span className="font-mono text-xl text-[#C9A46B]">
                        {formatPrice(service.priceRub)}
                      </span>
                    </div>

                    <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                      <Clock className="h-3.5 w-3.5 text-[#C9A46B]" />
                      Длительность: {formatDuration(service.durationMinutes)}
                    </p>

                    <p className="text-sm leading-relaxed text-[#EDE6D6]/72">
                      {service.description}
                    </p>

                    <ul className="space-y-2 border-t border-white/10 pt-4 text-xs text-[#EDE6D6]/75">
                      {service.included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A46B]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:px-7">
                  <div className="text-[11px] text-[#8E867B]">
                    Мастера:{" "}
                    <span className="text-[#EDE6D6]/85">
                      {matchingBarbers.map((b) => b.name.split(" ")[0]).join(", ")}
                    </span>
                  </div>

                  <Link
                    href={`/booking?service=${service.slug}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#C9A46B] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
                  >
                    Записаться
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
