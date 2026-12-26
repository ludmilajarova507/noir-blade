"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Clock, Star } from "lucide-react";
import type { BarberProfile } from "@/lib/types";

interface BarbersShowcaseSectionProps {
  barbers: Array<BarberProfile & { nearestSlot: string }>;
}

export function BarbersShowcaseSection({ barbers }: BarbersShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);

  const totalStr = String(barbers.length).padStart(2, "0");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const mm = gsap.matchMedia();

    // Desktop: pinned horizontal ScrollTrigger reel with portrait parallax
    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getScrollDistance = () =>
          Math.max(track.scrollWidth - viewport.clientWidth, 0);

        const horizontalTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${Math.max(getScrollDistance(), 600)}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${self.progress})`;
              }
              if (counterRef.current) {
                const idx = Math.min(
                  barbers.length,
                  Math.max(1, Math.round(self.progress * (barbers.length - 1)) + 1),
                );
                counterRef.current.textContent = `${String(idx).padStart(2, "0")} / ${totalStr}`;
              }
            },
          },
        });

        const images = gsap.utils.toArray<HTMLElement>("[data-barber-parallax]");
        images.forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -7, scale: 1.14 },
            {
              xPercent: 7,
              scale: 1.14,
              ease: "none",
              scrollTrigger: {
                trigger: img.closest("article") || img,
                containerAnimation: horizontalTween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
      },
    );

    // Mobile / Tablet: staggered vertical ScrollTrigger reveal
    mm.add(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-barber-card]");
        cards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: 34 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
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
      },
    );

    return () => mm.revert();
  }, [barbers.length, totalStr]);

  return (
    <section
      id="barbers"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center overflow-hidden border-b border-white/10 bg-[#050505] py-20 text-[#EDE6D6] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/10 pb-7 md:flex-row md:items-end">
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ II — МАСТЕРА АТЕЛЬЕ · КРЕСЛА 01—{totalStr}
            </p>
            <h2 className="font-serif text-[clamp(2.4rem,4.8vw,4.5rem)] font-light leading-[0.98] tracking-[-0.025em]">
              Восемь <span className="italic text-[#C9A46B]">кресел</span>. Восемь почерков.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="hidden items-center gap-3 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B] lg:flex">
              <span className="inline-flex items-center gap-1.5 text-[#C9A46B]">
                Scroll <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span ref={counterRef} className="text-[#EDE6D6]">
                01 / {totalStr}
              </span>
            </div>

            <Link
              href="/barbers"
              className="group inline-flex w-fit items-center gap-2 border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              Все {barbers.length} мастеров
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Viewport for horizontal ScrollTrigger reel on desktop / grid on mobile */}
      <div
        ref={viewportRef}
        className="w-full overflow-visible px-5 sm:px-8 lg:overflow-hidden lg:px-12"
      >
        <div
          ref={trackRef}
          className="grid gap-5 sm:grid-cols-2 lg:flex lg:w-max lg:flex-nowrap lg:gap-0 lg:border-l lg:border-white/10"
        >
          {barbers.map((barber) => (
            <article
              key={barber.id}
              data-barber-card
              className="group flex flex-col justify-between border border-white/10 bg-[#070605] p-5 transition-colors duration-500 hover:bg-[#0E0C09] sm:p-6 lg:w-[340px] lg:shrink-0 lg:border-l-0 lg:border-r lg:border-y xl:w-[368px]"
            >
              <div>
                <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                  <span>CHAIR {barber.chairNumber}</span>
                  <span className="inline-flex items-center gap-1 text-[#C9A46B]">
                    <Star className="h-3 w-3 fill-[#C9A46B] text-[#C9A46B]" />
                    {barber.rating.toFixed(2)}
                  </span>
                </div>

                <Link
                  href={`/barbers/${barber.slug}`}
                  className="relative block aspect-[3/4] overflow-hidden border border-white/10 bg-[#0B0A09]"
                >
                  <img
                    data-barber-parallax
                    src={barber.photoUrl}
                    alt={barber.name}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out will-change-transform group-hover:brightness-110"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] uppercase text-[#EDE6D6] backdrop-blur-md">
                      <Clock className="h-3 w-3 text-[#C9A46B]" />
                      {barber.nearestSlot}
                    </span>
                  </div>
                </Link>

                <div className="mt-5 space-y-1.5">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B]">
                    {barber.grade} · {barber.experienceYears} лет стажа
                  </p>
                  <h3 className="font-serif text-3xl font-light text-[#EDE6D6] transition-colors group-hover:text-white">
                    <Link href={`/barbers/${barber.slug}`}>{barber.name}</Link>
                  </h3>
                  <p className="pt-1 text-xs leading-relaxed text-[#8E867B]">
                    {barber.shortBio}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                <Link
                  href={`/barbers/${barber.slug}`}
                  className="flex items-center justify-center border border-white/15 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]/85 transition-colors hover:border-[#EDE6D6] hover:text-[#EDE6D6]"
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
            </article>
          ))}
        </div>
      </div>

      {/* Desktop horizontal scroll progress hairline */}
      <div className="mx-auto mt-8 hidden w-full max-w-[1440px] px-12 lg:block">
        <div className="relative h-[1px] w-full bg-white/12">
          <div
            ref={progressRef}
            className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-[#C9A46B]"
          />
        </div>
      </div>
    </section>
  );
}
