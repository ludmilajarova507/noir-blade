"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, Star } from "lucide-react";
import { motion } from "motion/react";
import type { BarberProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BarbersScrollShowcaseProps {
  barbers: Array<BarberProfile & { nearestSlot: string }>;
}

const GRADE_FILTERS = [
  { id: "all", label: "Все мастера" },
  { id: "Арт-директор", label: "Арт-директор" },
  { id: "Топ-барбер", label: "Топ-барбер" },
  { id: "Старший мастер", label: "Старший мастер" },
  { id: "rituals", label: "Борода и ритуалы" },
];

export function BarbersScrollShowcase({ barbers }: BarbersScrollShowcaseProps) {
  const [filter, setFilter] = useState("all");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const filtered = barbers.filter((b) => {
    if (filter === "all") return true;
    if (filter === "rituals") {
      return (
        b.grade.toLowerCase().includes("бород") ||
        b.grade.toLowerCase().includes("ритуал")
      );
    }
    return b.grade === filter;
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-dir-card]");
      cards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 42, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            delay: (idx % 2) * 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      const imgs = gsap.utils.toArray<HTMLElement>("[data-dir-img]");
      imgs.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: img.closest("article") || img,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 75%",
              end: "bottom bottom",
              scrub: true,
            },
          },
        );
      }

      ScrollTrigger.refresh();
    }, el);

    return () => ctx.revert();
  }, [filter]);

  return (
    <div ref={containerRef} className="space-y-10">
      {/* Scroll progress indicator hairline */}
      <div className="sticky top-[72px] z-20 -mx-1 bg-[#050505]/90 px-1 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          {GRADE_FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "relative px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors",
                  active
                    ? "text-[#050505]"
                    : "border border-white/12 text-[#EDE6D6]/75 hover:border-[#C9A46B]/60",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="barber-grade-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 bg-[#C9A46B]"
                  />
                ) : null}
                <span className="relative z-10">
                  {item.label}
                  {item.id === "all" ? ` (${barbers.length})` : ""}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 h-[1px] w-full bg-white/10">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-[#C9A46B]"
          />
        </div>
      </div>

      {/* Staggered ScrollTrigger Grid */}
      <div className="grid gap-8 md:grid-cols-2">
        {filtered.map((barber) => (
          <article
            key={barber.id}
            data-dir-card
            className="group grid border border-white/12 bg-[#0B0A09] transition-colors hover:border-[#C9A46B]/50 sm:grid-cols-12"
          >
            <Link
              href={`/barbers/${barber.slug}`}
              className="relative overflow-hidden bg-black sm:col-span-5"
            >
              <img
                data-dir-img
                src={barber.photoUrl}
                alt={barber.name}
                className="aspect-[3/4] h-full w-full object-cover object-top will-change-transform"
              />
              <div className="absolute left-3 top-3 border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] uppercase text-[#EDE6D6] backdrop-blur-md">
                Кресло {barber.chairNumber}
              </div>
            </Link>

            <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
                  <span className="text-[#C9A46B]">
                    {barber.grade} · {barber.experienceYears} лет
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#EDE6D6]">
                    <Star className="h-3 w-3 fill-[#C9A46B] text-[#C9A46B]" />
                    {barber.rating.toFixed(2)} ({barber.reviewsCount})
                  </span>
                </div>

                <h2 className="font-serif text-4xl font-light text-[#EDE6D6]">
                  <Link
                    href={`/barbers/${barber.slug}`}
                    className="transition-colors hover:text-[#C9A46B]"
                  >
                    {barber.name}
                  </Link>
                </h2>

                <p className="text-sm leading-relaxed text-[#EDE6D6]/72">
                  {barber.shortBio}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {barber.specializations.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="border border-white/12 px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] uppercase text-[#8E867B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
                <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6]/85">
                  <Clock className="h-3.5 w-3.5 text-[#C9A46B]" />
                  Ближайшее окно: <span className="text-[#C9A46B]">{barber.nearestSlot}</span>
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={`/barbers/${barber.slug}`}
                    className="flex items-center justify-center border border-white/15 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6] transition-colors hover:border-[#EDE6D6]"
                  >
                    Подробнее
                  </Link>
                  <Link
                    href={`/booking?barber=${barber.slug}`}
                    className="flex items-center justify-center bg-[#C9A46B] py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
                  >
                    Записаться
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
