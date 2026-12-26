"use client";

import { useEffect, useState } from "react";
import { Loader2, TrendingUp } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import type { AdminBarber } from "./types";

interface AnalyticsPayload {
  fromISO: string;
  toISO: string;
  summary: {
    totalBookings: number;
    completedCount: number;
    confirmedCount: number;
    pendingCount: number;
    cancelledCount: number;
    noShowCount: number;
    actualRevenue: number;
    projectedRevenue: number;
    cancelledRatePct: number;
    noShowRatePct: number;
    totalUniqueClients: number;
    returningClientsCount: number;
    retentionRatePct: number;
  };
  topServices: Array<{
    serviceId: string;
    name: string;
    count: number;
    completedCount: number;
    revenue: number;
  }>;
  barberUtilization: Array<{
    barberId: string;
    name: string;
    grade: string;
    bookingsCount: number;
    actualRevenue: number;
    projectedRevenue: number;
    bookedMinutes: number;
    availableMinutes: number;
    utilizationPct: number;
  }>;
  heatmap: {
    days: string[];
    hours: number[];
    cells: number[][];
    maxCount: number;
  };
}

export function AnalyticsTab({ barbers }: { barbers: AdminBarber[] }) {
  const [period, setPeriod] = useState<"day" | "week" | "month" | "custom">("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [barberId, setBarberId] = useState("");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams();
        sp.set("period", period);
        if (period === "custom" && from && to) {
          sp.set("from", from);
          sp.set("to", to);
        }
        if (barberId) sp.set("barberId", barberId);

        const res = await fetch(`/api/admin/analytics?${sp.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(json.error || "Ошибка загрузки аналитики");
          return;
        }
        setData(json);
      } catch {
        if (!cancelled) setError("Ошибка сети");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [period, from, to, barberId]);

  const heatColor = (count: number, max: number) => {
    if (count === 0 || max === 0) return "bg-white/[0.03] text-[#8E867B]/40";
    const ratio = count / max;
    if (ratio >= 0.8) return "bg-[#C9A46B] text-[#050505] font-semibold";
    if (ratio >= 0.5) return "bg-[#C9A46B]/60 text-[#050505]";
    if (ratio >= 0.25) return "bg-[#C9A46B]/30 text-[#EDE6D6]";
    return "bg-[#C9A46B]/15 text-[#EDE6D6]/85";
  };

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="flex flex-wrap items-end justify-between gap-4 border border-white/12 bg-[#0B0A09] p-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["day", "День"],
              ["week", "Неделя"],
              ["month", "Месяц"],
              ["custom", "Произвольный"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setPeriod(val)}
              className={cn(
                "px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors",
                period === val
                  ? "bg-[#C9A46B] font-semibold text-[#050505]"
                  : "border border-white/12 text-[#EDE6D6]/80 hover:border-[#C9A46B]/60",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {period === "custom" ? (
            <>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
              />
              <span className="text-[#8E867B]">—</span>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
              />
            </>
          ) : null}

          <select
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
            className="border border-white/15 bg-black/60 px-3.5 py-2 text-xs text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          >
            <option value="">Все мастера</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-3 text-xs">
          {error}
        </p>
      ) : null}

      {loading || !data ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-20 font-mono text-xs uppercase tracking-[0.2em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Расчёт аналитики...
        </div>
      ) : (
        <>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B]">
            Период: {data.fromISO} — {data.toISO} · Время Ташкент (Asia/Tashkent)
          </p>

          {/* 6 KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Записей за период
              </p>
              <p className="font-serif text-5xl font-light text-[#EDE6D6]">
                {data.summary.totalBookings}
              </p>
              <p className="text-xs text-[#8E867B]">
                Завершено: {data.summary.completedCount} · Активных:{" "}
                {data.summary.confirmedCount + data.summary.pendingCount}
              </p>
            </div>

            <div className="border border-[#C9A46B]/35 bg-[#C9A46B]/10 p-6 space-y-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B]">
                <TrendingUp className="h-3.5 w-3.5" /> Выручка (факт)
              </p>
              <p className="font-serif text-4xl font-light text-[#EDE6D6] sm:text-5xl">
                {formatPrice(data.summary.actualRevenue)}
              </p>
              <p className="text-xs text-[#EDE6D6]/70">
                По завершённым визитам (COMPLETED)
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Прогноз выручки
              </p>
              <p className="font-serif text-4xl font-light text-[#C9A46B] sm:text-5xl">
                {formatPrice(data.summary.projectedRevenue)}
              </p>
              <p className="text-xs text-[#8E867B]">
                По CONFIRMED и PENDING записям
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Отмены
              </p>
              <p className="font-serif text-5xl font-light text-[#EDE6D6]">
                {data.summary.cancelledCount}{" "}
                <span className="font-mono text-lg text-[#B83227]">
                  {data.summary.cancelledRatePct}%
                </span>
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Неявки (no_show)
              </p>
              <p className="font-serif text-5xl font-light text-[#EDE6D6]">
                {data.summary.noShowCount}{" "}
                <span className="font-mono text-lg text-[#B83227]">
                  {data.summary.noShowRatePct}%
                </span>
              </p>
            </div>

            <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-2">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Возвращаемость (&gt;= 2 визитов)
              </p>
              <p className="font-serif text-5xl font-light text-[#C9A46B]">
                {data.summary.retentionRatePct}%
              </p>
              <p className="text-xs text-[#8E867B]">
                {data.summary.returningClientsCount} из {data.summary.totalUniqueClients} клиентов
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Barber Utilization */}
            <section className="space-y-5 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-6">
              <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
                ■ Загрузка мастеров
              </h2>
              <div className="space-y-4">
                {data.barberUtilization.map((b) => (
                  <div key={b.barberId} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <span className="text-[#EDE6D6]">
                        {b.name}{" "}
                        <span className="text-xs text-[#8E867B]">· {b.grade}</span>
                      </span>
                      <span className="font-mono text-xs text-[#C9A46B]">
                        {b.utilizationPct}% ({Math.round(b.bookedMinutes / 60 * 10) / 10} /{" "}
                        {Math.round(b.availableMinutes / 60)} ч)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-white/[0.06]">
                      <div
                        className="h-full bg-[#C9A46B] transition-all duration-500"
                        style={{ width: `${Math.min(100, b.utilizationPct)}%` }}
                      />
                    </div>
                    <p className="font-mono text-[10px] text-[#8E867B]">
                      Записей: {b.bookingsCount} · Факт: {formatPrice(b.actualRevenue)} · Прогноз:{" "}
                      {formatPrice(b.projectedRevenue)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Popular services */}
            <section className="space-y-5 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-6">
              <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
                ■ Популярные услуги
              </h2>
              {data.topServices.length === 0 ? (
                <p className="text-sm text-[#8E867B]">Нет записей за выбранный период.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E867B]">
                        <th className="pb-2.5">Услуга</th>
                        <th className="pb-2.5 text-right">Записей</th>
                        <th className="pb-2.5 text-right">Выручка</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topServices.map((s) => (
                        <tr key={s.serviceId} className="border-b border-white/5">
                          <td className="py-3 text-[#EDE6D6]">{s.name}</td>
                          <td className="py-3 text-right font-mono text-[#EDE6D6]">{s.count}</td>
                          <td className="py-3 text-right font-mono text-[#C9A46B]">
                            {formatPrice(s.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Heatmap 7x12 */}
          <section className="space-y-5 border border-white/12 bg-[#0B0A09] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
                ■ Тепловая карта загрузки (дни недели × часы)
              </h2>
              <span className="font-mono text-[10px] text-[#8E867B]">
                Максимум в ячейке: {data.heatmap.maxCount}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-separate border-spacing-1 text-center font-mono text-[10px]">
                <thead>
                  <tr>
                    <th className="w-12 text-left text-[#8E867B]">День</th>
                    {data.heatmap.hours.map((h) => (
                      <th key={h} className="pb-1 font-normal text-[#8E867B]">
                        {String(h).padStart(2, "0")}:00
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.heatmap.days.map((day, dIdx) => (
                    <tr key={day}>
                      <td className="text-left text-[#EDE6D6]/85">{day}</td>
                      {data.heatmap.cells[dIdx].map((count, hIdx) => (
                        <td
                          key={hIdx}
                          className={cn(
                            "h-9 border border-white/5 transition-colors",
                            heatColor(count, data.heatmap.maxCount),
                          )}
                          title={`${day} ${data.heatmap.hours[hIdx]}:00 — ${count} записей`}
                        >
                          {count > 0 ? count : "·"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
