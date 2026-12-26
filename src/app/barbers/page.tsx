import type { Metadata } from "next";
import Link from "next/link";
import { BarbersScrollShowcase } from "@/components/barbers/BarbersScrollShowcase";
import { getPublicBarbers } from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Мастера — NOIR & BLADE",
  description:
    "Восемь мастеров барбершопа NOIR & BLADE в Ташкенте: портфолио, грейд, стаж, рейтинг и ближайшие свободные окна.",
};

export default async function BarbersPage() {
  const barbers = await getPublicBarbers();
  const totalStr = String(barbers.length).padStart(2, "0");

  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-32 text-[#EDE6D6] sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="mb-10 flex flex-col justify-between gap-6 border-b border-white/10 pb-10 md:flex-row md:items-end">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ КОМАНДА АТЕЛЬЕ · КРЕСЛА 01—{totalStr}
            </p>
            <h1 className="font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.025em]">
              Наши <span className="italic text-[#C9A46B]">мастера</span>.
            </h1>
            <p className="text-sm leading-relaxed text-[#EDE6D6]/72 sm:text-base">
              Выберите мастера по специализации, стилю портфолио и ближайшему
              свободному окну из живого расписания.
            </p>
          </div>
          <Link
            href="/booking"
            className="inline-flex w-fit items-center border border-[#C9A46B] bg-[#C9A46B]/10 px-6 py-3 font-mono text-[11px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
          >
            Записаться к любому →
          </Link>
        </header>

        <BarbersScrollShowcase barbers={barbers} />
      </div>
    </div>
  );
}
