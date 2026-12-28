"use client";

import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

interface StatsPayload {
  summary: {
    totalBookings: number;
    completedCount: number;
    upcomingCount: number;
    cancelledCount: number;
    noShowCount: number;
    actualRevenue: number;
    projectedRevenue: number;
    rating: number;
    reviewsCount: number;
    totalClients: number;
    returningClients: number;
    retentionRatePct: number;
  };
  reviews: Array<{
    id: string;
    clientName: string;
    serviceName: string;
    rating: number;
    comment: string;
    adminReply: string | null;
    createdAt: string;
  }>;
}

export function BarberStatsTab() {
  const [period, setPeriod] = useState<"week" | "month" | "all">("all");
  const [data, setData] = useState<StatsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/barber/stats?period=${period}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 border border-white/12 bg-[#0B0A09] p-5">
        {(
          [
            ["week", "Неделя"],
            ["month", "Месяц"],
            ["all", "Всё время"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => {
              setLoading(true);
              setPeriod(val);
            }}
            className={cn(
              "px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase",
              period === val
                ? "bg-[#C9A46B] font-semibold text-[#050505]"
                : "border border-white/12 text-[#EDE6D6]/80 hover:border-[#C9A46B]/60",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading || !data ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Расчёт статистики...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="border border-white/12 bg-[#0B0A09] p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-[#8E867B]">Записи</p>
              <p className="font-serif text-4xl font-light text-[#EDE6D6]">
                {data.summary.totalBookings}
              </p>
              <p className="text-[11px] text-[#8E867B]">
                Завершено: {data.summary.completedCount} · Предстоит:{" "}
                {data.summary.upcomingCount}
              </p>
            </div>

            <div className="border border-[#C9A46B]/35 bg-[#C9A46B]/10 p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-[#C9A46B]">Выручка (факт)</p>
              <p className="font-serif text-3xl font-light text-[#EDE6D6]">
                {formatPrice(data.summary.actualRevenue)}
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-[#8E867B]">Прогноз</p>
              <p className="font-serif text-3xl font-light text-[#C9A46B]">
                {formatPrice(data.summary.projectedRevenue)}
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-[#8E867B]">Рейтинг</p>
              <p className="inline-flex items-center gap-2 font-serif text-4xl font-light text-[#EDE6D6]">
                <Star className="h-5 w-5 fill-[#C9A46B] text-[#C9A46B]" />
                {data.summary.rating.toFixed(2)}
              </p>
              <p className="text-[11px] text-[#8E867B]">
                Отзывов: {data.summary.reviewsCount}
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-5 space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-[#8E867B]">Возвращаемость</p>
              <p className="font-serif text-4xl font-light text-[#C9A46B]">
                {data.summary.retentionRatePct}%
              </p>
              <p className="text-[11px] text-[#8E867B]">
                {data.summary.returningClients} из {data.summary.totalClients} гостей
              </p>
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              ■ Мои отзывы ({data.reviews.length})
            </h2>
            {data.reviews.length === 0 ? (
              <p className="border border-white/12 bg-[#0B0A09] p-8 text-sm text-[#8E867B]">
                Пока нет опубликованных отзывов.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {data.reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="space-y-3 border border-white/12 bg-[#0B0A09] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5 fill-[#C9A46B] text-[#C9A46B]"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[10px] uppercase text-[#8E867B]">
                        {rev.serviceName}
                      </span>
                    </div>
                    <p className="font-serif text-2xl font-light text-[#EDE6D6]">
                      «{rev.comment}»
                    </p>
                    <p className="font-mono text-[10px] uppercase text-[#C9A46B]">
                      {rev.clientName}
                    </p>
                    {rev.adminReply ? (
                      <p className="border-l border-[#C9A46B]/40 pl-3 text-xs text-[#8E867B]">
                        Ответ ателье: {rev.adminReply}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
