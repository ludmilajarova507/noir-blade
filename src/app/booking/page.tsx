import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Онлайн-запись — NOIR & BLADE",
  description: "Запись на стрижку, бороду или ритуал за пять шагов с выбором мастера и времени.",
};

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-32 text-[#EDE6D6] sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="mb-12 max-w-3xl space-y-4">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
            ■ ОНЛАЙН-БРОНИРОВАНИЕ
          </p>
          <h1 className="font-serif text-[clamp(2.8rem,6vw,5.2rem)] font-light leading-[0.95] tracking-[-0.025em]">
            Запись в <span className="italic text-[#C9A46B]">кресло</span>.
          </h1>
          <p className="text-sm leading-relaxed text-[#EDE6D6]/72 sm:text-base">
            Выберите услугу, мастера и удобное окно. После подтверждения можно
            подключить напоминания в Telegram в один клик.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="border border-white/10 bg-[#0B0A09] p-12 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#8E867B]">
              Загрузка формы записи...
            </div>
          }
        >
          <BookingWizard />
        </Suspense>
      </div>
    </div>
  );
}
