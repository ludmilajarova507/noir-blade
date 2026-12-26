"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Send, ShieldCheck } from "lucide-react";
import { SHOP_INFO } from "@/lib/mock-data";

const MANIFESTO_LINES = [
  "Хорошая стрижка не кричит.",
  "Она читается в тишине — по линии затылка, по тому,",
  "как волосы ложатся через четыре недели утром,",
  "и по спокойствию человека, который выходит из кресла.",
];

export function CraftManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-manifesto-line]");
      gsap.fromTo(
        lines,
        { opacity: 0.16, y: 20, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          stagger: 0.18,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 72%",
            end: "center 52%",
            scrub: 0.8,
          },
        },
      );

      const photos = gsap.utils.toArray<HTMLElement>("[data-parallax-photo]");
      photos.forEach((photo, idx) => {
        gsap.fromTo(
          photo,
          { y: idx % 2 === 0 ? 28 : -18 },
          {
            y: idx % 2 === 0 ? -18 : 24,
            ease: "none",
            scrollTrigger: {
              trigger: photo,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#EAE4DB] py-24 text-[#11100E] sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Florilegium-inspired archival header */}
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-[#11100E]/15 pb-8 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#11100E]/60">
              (ФИЛОСОФИЯ) · VOL. 01
            </p>
            <h2 className="font-serif text-[clamp(2.6rem,5.2vw,4.8rem)] font-light leading-[0.96] tracking-[-0.025em]">
              Ремесло вместо <span className="italic">конвейера</span>.
            </h2>
          </div>

          <p className="max-w-xs font-serif text-lg italic leading-relaxed text-[#11100E]/70">
            Мы отказались от потока по 25 минут и музыки из колонок на пределе.
            Только точное время, дамасская сталь и живой разговор.
          </p>
        </div>

        {/* Scroll Text Disintegration inspired manifesto */}
        <div className="mx-auto max-w-5xl py-6 text-left sm:py-10">
          {MANIFESTO_LINES.map((line, i) => (
            <p
              key={line}
              data-manifesto-line
              className={`font-serif text-[clamp(1.9rem,4vw,3.8rem)] font-light leading-[1.14] tracking-[-0.02em] ${
                i === 0 ? "italic text-[#11100E]" : "text-[#11100E]/92"
              }`}
            >
              {line}
            </p>
          ))}
        </div>

        {/* Staggered 3-frame editorial gallery */}
        <div className="mt-14 grid gap-6 md:grid-cols-12 md:items-end">
          <div
            data-parallax-photo
            className="overflow-hidden border border-[#11100E]/12 bg-[#DDD5C9] md:col-span-4"
          >
            <img
              src="/images/craft-razor.jpg"
              alt="Японская опасная бритва и латунная чаша"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="flex items-center justify-between px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#11100E]/70">
              <span>01 · Сталь и пар</span>
              <span>Damascus</span>
            </div>
          </div>

          <div
            data-parallax-photo
            className="overflow-hidden border border-[#11100E]/12 bg-[#DDD5C9] md:col-span-5"
          >
            <img
              src="/images/atelier-space.jpg"
              alt="Интерьер и эспрессо-лаунж NOIR & BLADE"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="flex items-center justify-between px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#11100E]/70">
              <span>02 · Лаунж и эспрессо</span>
              <span>Тараса Шевченко</span>
            </div>
          </div>

          <div
            data-parallax-photo
            className="overflow-hidden border border-[#11100E]/12 bg-[#DDD5C9] md:col-span-3"
          >
            <img
              src="/images/lookbook-1.jpg"
              alt="Финишная геометрия стрижки"
              className="aspect-[3/4] w-full object-cover"
            />
            <div className="flex items-center justify-between px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#11100E]/70">
              <span>03 · Геометрия</span>
              <span>Skin Fade</span>
            </div>
          </div>
        </div>

        {/* Allo-inspired compact bento stats + Telegram Mini App block */}
        <div className="mt-16 grid gap-4 md:grid-cols-12">
          <div className="flex flex-col justify-between border border-[#11100E]/12 bg-[#DED7CC] p-7 md:col-span-4">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#11100E]/60">
              Визитов с 2019 года
            </span>
            <p className="mt-6 font-serif text-6xl font-light tracking-[-0.03em] text-[#11100E]">
              4 800<span className="text-[#8E6A36]">+</span>
            </p>
            <p className="mt-2 text-xs text-[#11100E]/70">
              Средний рейтинг мастеров по проверенным отзывам — 4.97 из 5.
            </p>
          </div>

          <div className="flex flex-col justify-between border border-[#11100E]/12 bg-[#C9A46B] p-7 text-[#11100E] md:col-span-3">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#11100E]/70">
              Возвращаются снова
            </span>
            <p className="mt-6 font-serif text-6xl font-light tracking-[-0.03em]">
              78%
            </p>
            <p className="mt-2 text-xs text-[#11100E]/80">
              Гостей записываются к своему постоянному мастеру.
            </p>
          </div>

          <div className="flex flex-col justify-between bg-[#0B0A09] p-7 text-[#EDE6D6] md:col-span-5">
            <div className="flex items-start justify-between gap-4">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B]">
                ■ Telegram Mini App
              </span>
              <ShieldCheck className="h-4 w-4 text-[#C9A46B]" />
            </div>

            <div className="mt-6 space-y-2">
              <h3 className="font-serif text-3xl font-light leading-tight">
                Запись, перенос и напоминания — в{" "}
                <span className="italic text-[#C9A46B]">одном</span> боте.
              </h3>
              <p className="text-xs leading-relaxed text-[#EDE6D6]/70">
                После бронирования на сайте нажмите «Получать напоминания в Telegram» —
                бот напомнит за 24 часа и за 1 час до визита.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/tg"
                className="inline-flex items-center gap-2 bg-[#C9A46B] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
              >
                <Send className="h-3.5 w-3.5" />
                Открыть Mini App
              </Link>
              <a
                href={SHOP_INFO.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/20 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
              >
                @{SHOP_INFO.telegramUsername}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
