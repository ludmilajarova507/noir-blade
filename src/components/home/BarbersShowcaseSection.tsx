"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Star } from "lucide-react";
import { motion } from "motion/react";
import type { BarberProfile } from "@/lib/types";

interface BarbersShowcaseSectionProps {
  barbers: Array<BarberProfile & { nearestSlot: string }>;
}

export function BarbersShowcaseSection({ barbers }: BarbersShowcaseSectionProps) {
  return (
    <section
      id="barbers"
      className="relative border-b border-white/10 bg-[#050505] py-24 text-[#EDE6D6] sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ II — МАСТЕРА АТЕЛЬЕ
            </p>
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[0.98] tracking-[-0.025em]">
              Четыре <span className="italic text-[#C9A46B]">кресла</span>. Четыре почерка.
            </h2>
          </div>

          <Link
            href="/barbers"
            className="group inline-flex w-fit items-center gap-2 border border-white/15 px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
          >
            Все мастера
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* .solutions Swiss 4-column hairline grid */}
        <div className="grid border-l border-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {barbers.map((barber, idx) => {
            const nearest = barber.nearestSlot;
            return (
              <motion.article
                key={barber.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col justify-between border-b border-r border-white/10 bg-[#070605] p-5 transition-colors duration-500 hover:bg-[#0E0C09] sm:p-6"
              >
                <div>
                  {/* Top metadata rail */}
                  <div className="mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                    <span>CHAIR {barber.chairNumber}</span>
                    <span className="inline-flex items-center gap-1 text-[#C9A46B]">
                      <Star className="h-3 w-3 fill-[#C9A46B] text-[#C9A46B]" />
                      {barber.rating.toFixed(2)}
                    </span>
                  </div>

                  {/* Portrait with smooth editorial hover zoom */}
                  <Link
                    href={`/barbers/${barber.slug}`}
                    className="relative block aspect-[3/4] overflow-hidden border border-white/10 bg-[#0B0A09]"
                  >
                    <img
                      src={barber.photoUrl}
                      alt={barber.name}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] uppercase text-[#EDE6D6] backdrop-blur-md">
                        <Clock className="h-3 w-3 text-[#C9A46B]" />
                        {nearest}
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
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
