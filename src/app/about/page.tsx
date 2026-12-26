import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "О нас — NOIR & BLADE",
  description: "История, философия, инструмент и пространство барбершопа NOIR & BLADE в Ташкенте, ул. Тараса Шевченко, 24.",
};

const PRINCIPLES = [
  {
    index: "01",
    title: "Никакой спешки",
    text: "На одну стрижку мы закладываем полный час. Этого хватает, чтобы точно увидеть форму, не торопить бритву и оставить вам спокойный выдох.",
  },
  {
    index: "02",
    title: "Японская сталь и уход",
    text: "Ножницы ручной заточки, опасные бритвы из дамасской стали, льняные полотенца и гипоаллергенная косметика без навязчивых отдушек.",
  },
  {
    index: "03",
    title: "Чистота сервиса",
    text: "Запись на сайте или в Telegram работает по реальному графику мастеров — без накладок, лишних звонков и ожидания в коридоре.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-32 text-[#EDE6D6] sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="mb-16 max-w-4xl space-y-5">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
            ■ О ПРОСТРАНСТВЕ · EST. 2019
          </p>
          <h1 className="font-serif text-[clamp(2.8rem,6.2vw,5.6rem)] font-light leading-[0.95] tracking-[-0.025em]">
            Мужское ателье, где ценится{" "}
            <span className="italic text-[#C9A46B]">тишина</span> и точность.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#EDE6D6]/75">
            NOIR &amp; BLADE появился в 2019 году в Ташкенте, на улице Тараса Шевченко, как альтернатива
            шумным сетевым барбершопам. Мы объединили эстетику классического
            портновского ателье, живую работу мастеров и современный цифровой сервис.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-12">
          <div className="overflow-hidden border border-white/12 md:col-span-7">
            <img
              src="/images/atelier-space.jpg"
              alt="Интерьер NOIR & BLADE"
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden border border-white/12 md:col-span-5">
            <img
              src="/images/craft-razor.jpg"
              alt="Дамасская сталь и латунная чаша"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>

        <section className="mt-20 grid border-t border-l border-white/10 md:grid-cols-3">
          {PRINCIPLES.map((item) => (
            <div
              key={item.index}
              className="space-y-4 border-b border-r border-white/10 bg-[#0B0A09] p-8"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-[#C9A46B]">
                {item.index}
              </span>
              <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#8E867B]">{item.text}</p>
            </div>
          ))}
        </section>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-white/12 bg-[#0B0A09] p-8 sm:p-10">
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              Готовы к визиту?
            </p>
            <h2 className="font-serif text-4xl font-light">
              Выберите свободное <span className="italic text-[#C9A46B]">окно</span> сегодня.
            </h2>
          </div>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 bg-[#C9A46B] px-7 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
          >
            Онлайн-запись <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
