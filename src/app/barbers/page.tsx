import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Star } from "lucide-react";
import { BARBERS, getNearestSlotLabel } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Мастера — NOIR & BLADE",
  description: "Четыре мастера барбершопа NOIR & BLADE: портфолио, грейд, стаж, рейтинг и ближайшие свободные окна.",
};

export default function BarbersPage() {
  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-32 text-[#EDE6D6] sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="mb-14 flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ КОМАНДА АТЕЛЬЕ · КРЕСЛА 01—04
            </p>
            <h1 className="font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.025em]">
              Наши <span className="italic text-[#C9A46B]">мастера</span>.
            </h1>
            <p className="text-sm leading-relaxed text-[#EDE6D6]/72 sm:text-base">
              Выберите мастера по специализации, стилю портфолио и ближайшему
              свободному окну.
            </p>
          </div>
          <Link
            href="/booking"
            className="inline-flex w-fit items-center border border-[#C9A46B] bg-[#C9A46B]/10 px-6 py-3 font-mono text-[11px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
          >
            Записаться к любому →
          </Link>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          {BARBERS.map((barber) => {
            const nearest = getNearestSlotLabel(barber.slug);
            return (
              <article
                key={barber.id}
                className="group grid border border-white/12 bg-[#0B0A09] transition-colors hover:border-[#C9A46B]/50 sm:grid-cols-12"
              >
                <Link
                  href={`/barbers/${barber.slug}`}
                  className="relative overflow-hidden bg-black sm:col-span-5"
                >
                  <img
                    src={barber.photoUrl}
                    alt={barber.name}
                    className="aspect-[3/4] h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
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
                      <Link href={`/barbers/${barber.slug}`} className="hover:text-[#C9A46B] transition-colors">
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
                      Ближайшее окно: <span className="text-[#C9A46B]">{nearest}</span>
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
            );
          })}
        </div>
      </div>
    </div>
  );
}
