"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EXCEPTION_TYPE_LABELS,
  WEEKDAYS_FULL,
  type AdminExceptionRow,
  type AdminScheduleRow,
} from "@/components/admin/types";

const ORDERED_DOW = [1, 2, 3, 4, 5, 6, 0];

const STATUS_LABELS: Record<AdminExceptionRow["status"], string> = {
  APPROVED: "Одобрено",
  PENDING: "На согласовании",
  REJECTED: "Отклонено",
};

export function BarberScheduleTab() {
  const [schedules, setSchedules] = useState<AdminScheduleRow[]>([]);
  const [exceptions, setExceptions] = useState<AdminExceptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  const [excType, setExcType] = useState<AdminExceptionRow["type"]>("EXTRA_BREAK");
  const [startsDate, setStartsDate] = useState("");
  const [endsDate, setEndsDate] = useState("");
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:00");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/barber/schedule", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const rows: AdminScheduleRow[] = ORDERED_DOW.map((dow) => {
          const found = (data.schedules ?? []).find(
            (s: AdminScheduleRow) => s.dayOfWeek === dow,
          );
          return (
            found ?? {
              dayOfWeek: dow,
              isWorkingDay: dow !== 1,
              startTime: "10:00",
              endTime: "22:00",
              lunchStart: "14:00",
              lunchEnd: "15:00",
            }
          );
        });
        setSchedules(rows);
        setExceptions(data.exceptions ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setError(null);
    const needsTime = excType === "EXTRA_BREAK" || excType === "CUSTOM_HOURS";
    const res = await fetch("/api/barber/exceptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: excType,
        startsDate,
        endsDate: endsDate || startsDate,
        startTime: needsTime ? startTime : null,
        endTime: needsTime ? endTime : null,
        note,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Не удалось добавить исключение");
      return;
    }
    setNote("");
    setStartsDate("");
    setEndsDate("");
    setMsg(
      excType === "EXTRA_BREAK"
        ? "Перерыв добавлен и сразу учтён в слотах."
        : "Запрос отправлен администратору на согласование.",
    );
    setRefreshTick((t) => t + 1);
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const res = await fetch(`/api/barber/exceptions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Не удалось удалить");
      return;
    }
    setRefreshTick((t) => t + 1);
  };

  const needsTime = excType === "EXTRA_BREAK" || excType === "CUSTOM_HOURS";

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
        <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка графика...
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="space-y-4 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-6">
        <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
          ■ Мой регулярный график
        </h2>
        <div className="space-y-2">
          {schedules.map((row) => (
            <div
              key={row.dayOfWeek}
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 border px-4 py-3 text-sm",
                row.isWorkingDay
                  ? "border-white/10 bg-black/35"
                  : "border-white/5 bg-white/[0.01] opacity-55",
              )}
            >
              <span className="text-[#EDE6D6]">{WEEKDAYS_FULL[row.dayOfWeek]}</span>
              {row.isWorkingDay ? (
                <div className="font-mono text-xs text-[#EDE6D6]">
                  {row.startTime} — {row.endTime}
                  {row.lunchStart && row.lunchEnd ? (
                    <span className="ml-3 text-[#8E867B]">
                      обед {row.lunchStart}–{row.lunchEnd}
                    </span>
                  ) : null}
                </div>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E867B]">
                  Выходной
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-6">
        <div className="space-y-1.5">
          <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
            ■ Добавить перерыв / запросить исключение
          </h2>
          <p className="text-xs text-[#8E867B]">
            Разовый перерыв применяется сразу. Выходной, отпуск, больничный и изменение
            часов отправляются администратору на согласование.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-3 border-b border-white/10 pb-6">
          <select
            value={excType}
            onChange={(e) => setExcType(e.target.value as AdminExceptionRow["type"])}
            className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
          >
            {Object.entries(EXCEPTION_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="font-mono text-[9px] uppercase text-[#8E867B]">С даты</span>
              <input
                type="date"
                required
                value={startsDate}
                onChange={(e) => setStartsDate(e.target.value)}
                className="w-full border border-white/15 bg-black/60 px-2.5 py-2 font-mono text-xs text-[#EDE6D6]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[9px] uppercase text-[#8E867B]">По дату</span>
              <input
                type="date"
                value={endsDate}
                onChange={(e) => setEndsDate(e.target.value)}
                className="w-full border border-white/15 bg-black/60 px-2.5 py-2 font-mono text-xs text-[#EDE6D6]"
              />
            </label>
          </div>

          {needsTime ? (
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="font-mono text-[9px] uppercase text-[#8E867B]">Начало</span>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full border border-white/15 bg-black/60 px-2.5 py-2 font-mono text-xs text-[#EDE6D6]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[9px] uppercase text-[#8E867B]">Конец</span>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full border border-white/15 bg-black/60 px-2.5 py-2 font-mono text-xs text-[#EDE6D6]"
                />
              </label>
            </div>
          ) : null}

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Комментарий (например: обед, личный вопрос, отпуск)"
            className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
          />

          {msg ? (
            <p className="border border-[#C9A46B]/40 bg-[#C9A46B]/10 px-3 py-2 text-xs text-[#C9A46B]">
              {msg}
            </p>
          ) : null}
          {error ? (
            <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-3 py-2 text-xs">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 bg-[#C9A46B] py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
          >
            <Plus className="h-3.5 w-3.5" />
            {excType === "EXTRA_BREAK" ? "Добавить перерыв" : "Отправить запрос"}
          </button>
        </form>

        <div className="space-y-2.5">
          {exceptions.length === 0 ? (
            <p className="text-xs text-[#8E867B]">Исключений пока нет.</p>
          ) : (
            exceptions.map((exc) => (
              <div
                key={exc.id}
                className="flex items-start justify-between gap-3 border border-white/10 bg-black/35 p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A46B]">
                      {EXCEPTION_TYPE_LABELS[exc.type]}
                    </span>
                    <span
                      className={cn(
                        "px-1.5 py-0.5 font-mono text-[9px] uppercase",
                        exc.status === "APPROVED"
                          ? "bg-[#C9A46B]/15 text-[#C9A46B]"
                          : exc.status === "PENDING"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-[#B83227]/20 text-[#f29d96]",
                      )}
                    >
                      {STATUS_LABELS[exc.status]}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#EDE6D6]">
                    {exc.startsDate.slice(0, 10)}
                    {exc.endsDate.slice(0, 10) !== exc.startsDate.slice(0, 10)
                      ? ` — ${exc.endsDate.slice(0, 10)}`
                      : ""}
                    {exc.startTime && exc.endTime
                      ? ` · ${exc.startTime}–${exc.endTime}`
                      : ""}
                  </p>
                  {exc.note ? (
                    <p className="text-[11px] text-[#8E867B]">{exc.note}</p>
                  ) : null}
                </div>

                {exc.createdByRole === "BARBER" ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(exc.id)}
                    title="Удалить мой запрос"
                    className="inline-flex h-7 w-7 items-center justify-center border border-white/15 text-[#8E867B] hover:border-[#B83227] hover:text-[#B83227]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
