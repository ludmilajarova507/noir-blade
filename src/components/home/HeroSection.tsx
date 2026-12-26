"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { ObsidianShaderCanvas } from "@/components/three/ObsidianShaderCanvas";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { BarberProfile, ServiceItem } from "@/lib/types";
import { SHOP_INFO } from "@/lib/mock-data";
import { formatDuration, formatPrice } from "@/lib/utils";

interface HeroSectionProps {
  services: ServiceItem[];
  barbers: Array<BarberProfile & { nearestSlot: string }>;
}

export function HeroSection({ services, barbers }: HeroSectionProps) {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState(services[0]?.slug ?? "");
  const [selectedBarber, setSelectedBarber] = useState<string>("any");

  const activeService = useMemo(
    () => services.find((s) => s.slug === selectedService) ?? services[0],
    [selectedService, services],
  );

  const previewSlot = useMemo(() => {
    if (selectedBarber === "any") {
      return barbers[0]?.nearestSlot ?? "Уточнить окно";
    }
    return barbers.find((b) => b.slug === selectedBarber)?.nearestSlot ?? "Уточнить окно";
  }, [selectedBarber, barbers]);

  const handleQuickBook = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("service", selectedService);
    if (selectedBarber !== "any") {
      params.set("barber", selectedBarber);
    }
    router.push(`/booking?${params.toString()}`);
  };

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050505] pt-28 pb-12 sm:pt-32">
      {/* Background atmospheric atelier photography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45"
        style={{
          backgroundImage: "url('/images/hero-atelier.jpg')",
          filter: "brightness(0.62) contrast(1.08) saturate(0.75)",
        }}
      />

      {/* Interactive Three.js WebGL obsidian + brass shader */}
      <ObsidianShaderCanvas className="absolute inset-0 z-[1] mix-blend-screen opacity-75" />

      {/* Chiaroscuro vignette gradient for crisp readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_50%_38%,rgba(5,5,5,0.22)_0%,rgba(5,5,5,0.72)_62%,#050505_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-44 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
      />

      {/* 4-corner monospace telemetry (WebGPU HTML Text Renderer reference) */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#EDE6D6]/55 sm:px-8 lg:px-12">
        <span>EST. 2019 // TASHKENT</span>
        <span className="hidden sm:inline">CHAIRS 01—08</span>
        <span>{SHOP_INFO.coordinates}</span>
      </div>

      {/* Main editorial focal stage */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1440px] flex-col items-center px-5 py-12 text-center sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 inline-flex items-center gap-2.5 border border-[#C9A46B]/30 bg-black/45 px-4 py-1.5 font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B] backdrop-blur-md"
        >
          <Sparkles className="h-3 w-3" />
          ул. Тараса Шевченко, 24 · Ташкент
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl font-serif text-[clamp(3.1rem,8.4vw,7.4rem)] font-light leading-[0.94] tracking-[-0.03em] text-[#EDE6D6]"
        >
          Архитектура{" "}
          <span className="italic font-normal text-[#C9A46B]">мужского</span>{" "}
          образа и тишины.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-xl text-sm leading-relaxed text-[#EDE6D6]/70 sm:text-base"
        >
          Восемь кресел, японская сталь, выверенная геометрия каждой стрижки и
          запись без ожидания — на сайте или прямо в Telegram.
        </motion.p>

        {/* Horizon-inspired corner-bracketed smoked glass Quick-Booking Reticle */}
        <motion.form
          onSubmit={handleQuickBook}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="reticle-frame relative mt-10 w-full max-w-4xl border border-white/12 bg-[#0D0B09]/78 p-4 text-left shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5"
        >
          <span className="reticle-corner reticle-tl" />
          <span className="reticle-corner reticle-tr" />
          <span className="reticle-corner reticle-bl" />
          <span className="reticle-corner reticle-br" />

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B]">
            <span>Быстрая запись · шаг 1 из 5</span>
            <span className="inline-flex items-center gap-1.5 text-[#C9A46B]">
              <Clock className="h-3 w-3" />
              Ближайшее окно: {previewSlot}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
            <label className="block space-y-1.5">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Услуга
              </span>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full appearance-none border border-white/12 bg-black/55 px-3.5 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
              >
                {services.map((srv) => (
                  <option key={srv.slug} value={srv.slug} className="bg-[#0B0A09] text-[#EDE6D6]">
                    {srv.name} — {formatPrice(srv.priceRub)} ({formatDuration(srv.durationMinutes)})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Мастер
              </span>
              <select
                value={selectedBarber}
                onChange={(e) => setSelectedBarber(e.target.value)}
                className="w-full appearance-none border border-white/12 bg-black/55 px-3.5 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
              >
                <option value="any" className="bg-[#0B0A09] text-[#EDE6D6]">
                  Любой свободный мастер
                </option>
                {barbers.map((barber) => (
                  <option key={barber.slug} value={barber.slug} className="bg-[#0B0A09] text-[#EDE6D6]">
                    {barber.name} · {barber.grade}
                  </option>
                ))}
              </select>
            </label>

            <MagneticButton strength={0.18} className="w-full md:w-auto">
              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-2.5 whitespace-nowrap bg-[#C9A46B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6] md:w-auto"
              >
                Выбрать время
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </MagneticButton>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E867B]">
            <span>
              {activeService ? (
                <>
                  {activeService.categoryLabel} · {formatDuration(activeService.durationMinutes)} ·{" "}
                  <strong className="font-mono font-normal text-[#EDE6D6]">
                    {formatPrice(activeService.priceRub)}
                  </strong>
                </>
              ) : null}
            </span>
            <Link
              href="/barbers"
              className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]/75 underline-offset-4 transition-colors hover:text-[#C9A46B] hover:underline"
            >
              Выбрать по портфолио →
            </Link>
          </div>
        </motion.form>
      </div>

      {/* Bottom telemetry strip */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#EDE6D6]/55 sm:px-8 lg:px-12">
        <span className="flex items-center gap-2">
          <span className="inline-block h-[1px] w-6 bg-[#B83227]" />
          Онлайн-слоты без овербукинга
        </span>
        <a
          href="#services"
          className="transition-colors hover:text-[#C9A46B]"
        >
          Листать вниз ↓
        </a>
      </div>
    </section>
  );
}
