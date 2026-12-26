import type { Metadata } from "next";
import { LocationSection } from "@/components/home/LocationSection";
import { SHOP_INFO } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Контакты — NOIR & BLADE",
  description: "Адрес в Ташкенте (ул. Тараса Шевченко, 24), часы работы, телефон +998, маршрут и Telegram-бот NOIR & BLADE.",
};

export default function ContactsPage() {
  return (
    <div className="min-h-screen bg-[#050505] pt-28 text-[#EDE6D6] sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 pt-4 sm:px-8 lg:px-12">
        <header className="space-y-4 border-b border-white/10 pb-10">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
            ■ КОНТАКТЫ И МАРШРУТ
          </p>
          <h1 className="font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.025em]">
            Как нас <span className="italic text-[#C9A46B]">найти</span>.
          </h1>
          <p className="text-sm text-[#8E867B]">
            {SHOP_INFO.address} · {SHOP_INFO.hours} ·{" "}
            <a href={SHOP_INFO.phoneHref} className="font-mono text-[#EDE6D6] hover:text-[#C9A46B]">
              {SHOP_INFO.phone}
            </a>
          </p>
        </header>
      </div>
      <LocationSection />
    </div>
  );
}
