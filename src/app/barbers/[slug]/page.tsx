import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, Star } from "lucide-react";
import { PortfolioLightbox } from "@/components/barbers/PortfolioLightbox";
import { getPublicBarberDetail, getPublicServices } from "@/lib/public-queries";
import { formatDuration, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getPublicBarberDetail(slug);
  if (!detail) return { title: "Мастер не найден — NOIR & BLADE" };
  return {
    title: `${detail.barber.name} — ${detail.barber.grade} | NOIR & BLADE`,
    description: detail.barber.shortBio,
  };
}

export default async function BarberDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [detail, allServices] = await Promise.all([
    getPublicBarberDetail(slug),
    getPublicServices(),
  ]);
  if (!detail) notFound();

  const { barber, reviews: barberReviews, upcomingDays } = detail;

  const barberServices = barber.servicesPricing
    .map((pricing) => {
      const base = allServices.find((s) => s.slug === pricing.serviceSlug);
      if (!base) return null;
      return {
        ...base,
        priceRub: pricing.priceRub,
        durationMinutes: pricing.durationMinutes,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const workingDays = upcomingDays.filter((d) => !d.isDayOff);

  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-28 text-[#EDE6D6] sm:pt-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Link
          href="/barbers"
          className="mb-8 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B] transition-colors hover:text-[#C9A46B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Все мастера
        </Link>

        <section className="grid gap-10 border-b border-white/10 pb-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="reticle-frame relative overflow-hidden border border-white/12 bg-[#0B0A09]">
              <span className="reticle-corner reticle-tl" />
              <span className="reticle-corner reticle-tr" />
              <span className="reticle-corner reticle-bl" />
              <span className="reticle-corner reticle-br" />
              <img
                src={barber.photoUrl}
                alt={barber.name}
                className="aspect-[3/4] w-full object-cover object-top"
              />
              <div className="absolute left-4 top-4 border border-white/15 bg-black/65 px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B] backdrop-blur-md">
                Кресло {barber.chairNumber}
              </div>
            </div>
          </div>

          <div className="space-y-7 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] tracking-[0.18em] uppercase">
              <span className="border border-[#C9A46B]/40 bg-[#C9A46B]/10 px-3 py-1 text-[#C9A46B]">
                {barber.grade}
              </span>
              <span className="text-[#8E867B]">Стаж {barber.experienceYears} лет</span>
              <span className="inline-flex items-center gap-1.5 text-[#EDE6D6]">
                <Star className="h-3.5 w-3.5 fill-[#C9A46B] text-[#C9A46B]" />
                {barber.rating.toFixed(2)} ({barber.reviewsCount} отзывов)
              </span>
            </div>

            <h1 className="font-serif text-[clamp(3rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.025em]">
              {barber.name}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#EDE6D6]/80">
              {barber.fullBio}
            </p>

            <blockquote className="border-l-2 border-[#C9A46B] pl-5 font-serif text-2xl italic font-light leading-snug text-[#EDE6D6]/90">
              «{barber.approach}»
            </blockquote>

            <div className="flex flex-wrap gap-2">
              {barber.specializations.map((tag) => (
                <span
                  key={tag}
                  className="border border-white/15 bg-white/[0.02] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]/80"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href={`/booking?barber=${barber.slug}`}
                className="inline-flex items-center gap-2.5 bg-[#C9A46B] px-8 py-4 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
              >
                Записаться к мастеру
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-white/10 py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
                ■ ПОРТФОЛИО
              </p>
              <h2 className="font-serif text-4xl font-light sm:text-5xl">
                Галерея работ <span className="italic text-[#C9A46B]">мастера</span>
              </h2>
            </div>
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
              Нажмите на фото для просмотра в Lightbox
            </p>
          </div>

          <PortfolioLightbox items={barber.portfolio} barberName={barber.name} />
        </section>

        <section className="border-b border-white/10 py-20">
          <div className="mb-10 space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ ЖИВОЕ РАСПИСАНИЕ
            </p>
            <h2 className="font-serif text-4xl font-light sm:text-5xl">
              Ближайшие слоты у{" "}
              <span className="italic text-[#C9A46B]">{barber.name.split(" ")[0]}</span>
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workingDays.slice(0, 3).map((day) => {
              const free = day.slots.filter((s) => s.available).slice(0, 8);
              return (
                <div
                  key={day.dateISO}
                  className="border border-white/12 bg-[#0B0A09] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
                    <span className="text-[#EDE6D6]">
                      {day.weekdayShort} · {day.dayNumber} {day.monthShort}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#C9A46B]">
                      <Clock className="h-3.5 w-3.5" /> {free.length} окон
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {free.length > 0 ? (
                      free.map((slot) => (
                        <Link
                          key={slot.time}
                          href={`/booking?barber=${barber.slug}&date=${day.dateISO}&time=${slot.time}`}
                          className="border border-white/12 bg-black/40 py-2 text-center font-mono text-xs text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]"
                        >
                          {slot.time}
                        </Link>
                      ))
                    ) : (
                      <p className="col-span-4 py-3 text-center text-xs text-[#8E867B]">
                        Свободных окон нет
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-b border-white/10 py-20">
          <div className="mb-10 space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ УСЛУГИ И СТОИМОСТЬ
            </p>
            <h2 className="font-serif text-4xl font-light sm:text-5xl">
              Прейскурант мастера
            </h2>
          </div>

          <div className="border-t border-white/10">
            {barberServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between gap-4 border-b border-white/10 py-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <h3 className="font-serif text-3xl font-light text-[#EDE6D6]">
                    {service.name}
                  </h3>
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                    {service.categoryLabel} · {formatDuration(service.durationMinutes)}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <span className="font-mono text-lg text-[#EDE6D6]">
                    {formatPrice(service.priceRub)}
                  </span>
                  <Link
                    href={`/booking?barber=${barber.slug}&service=${service.slug}`}
                    className="inline-flex items-center gap-2 border border-[#C9A46B]/60 px-4 py-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:bg-[#C9A46B] hover:text-[#050505]"
                  >
                    Записаться <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="pt-20">
          <div className="mb-10 space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ ОТЗЫВЫ О МАСТЕРЕ
            </p>
            <h2 className="font-serif text-4xl font-light sm:text-5xl">
              Что говорят гости
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {barberReviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between gap-6 border border-white/12 bg-[#0B0A09] p-7"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#C9A46B] text-[#C9A46B]" />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#8E867B]">
                      {rev.dateLabel}
                    </span>
                  </div>
                  <p className="font-serif text-2xl font-light leading-snug text-[#EDE6D6]">
                    «{rev.comment}»
                  </p>
                  {rev.adminReply ? (
                    <p className="border-l border-[#C9A46B]/50 pl-4 text-xs text-[#8E867B]">
                      <strong className="text-[#C9A46B]">Ответ ателье:</strong> {rev.adminReply}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.16em] uppercase">
                  <span className="text-[#EDE6D6]">{rev.clientName}</span>
                  <span className="text-[#8E867B]">{rev.serviceName}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
