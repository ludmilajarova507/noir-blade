"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EXCEPTION_TYPE_LABELS,
  WEEKDAYS_FULL,
  type AdminBarber,
  type AdminExceptionRow,
  type AdminScheduleRow,
} from "./types";

const ORDERED_DOW = [1, 2, 3, 4, 5, 6, 0]; // Пн..Вс

export function ScheduleTab({ barbers }: { barbers: AdminBarber[] }) {
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const [schedules, setSchedules] = useState<AdminScheduleRow[]>([]);
  const [exceptions, setExceptions] = useState<AdminExceptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Exception form
  const [excType, setExcType] = useState<AdminExceptionRow["type"]>("DAY_OFF");
  const [startsDate, setStartsDate] = useState("");
  const [endsDate, setEndsDate] = useState("");
  const [startTime, setStartTime] = useState("12:00");
  const [endTime, setEndTime] = useState("18:00");
  const [note, setNote] = useState("");

  const load = useCallback(async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/schedules?barberId=${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка загрузки графика");
        return;
      }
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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!barberId) return;
    let cancelled = false;
    fetch(`/api/admin/schedules?barberId=${encodeURIComponent(barberId)}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error || "Ошибка загрузки графика");
          return;
        }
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
        setError(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [barberId]);

  const saveSchedules = async () => {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/schedules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barberId,
          days: schedules.map((d) => ({
            dayOfWeek: d.dayOfWeek,
            isWorkingDay: d.isWorkingDay,
            startTime: d.startTime,
            endTime: d.endTime,
            lunchStart: d.lunchStart || null,
            lunchEnd: d.lunchEnd || null,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось сохранить");
        return;
      }
      setMessage("Регулярный график сохранён.");
    } finally {
      setSaving(false);
    }
  };

  const addException = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const needsTime = excType === "CUSTOM_HOURS" || excType === "EXTRA_BREAK";
    const res = await fetch("/api/admin/exceptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barberId,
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
    setMessage("Исключение добавлено.");
    load(barberId);
  };

  const setExcStatus = async (id: string, status: AdminExceptionRow["status"]) => {
    await fetch(`/api/admin/exceptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load(barberId);
  };

  const deleteExc = async (id: string) => {
    await fetch(`/api/admin/exceptions/${id}`, { method: "DELETE" });
    load(barberId);
  };

  const needsTime = excType === "CUSTOM_HOURS" || excType === "EXTRA_BREAK";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/12 bg-[#0B0A09] p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
            Мастер:
          </span>
          <select
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
            className="border border-white/15 bg-black/60 px-4 py-2 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          >
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} · {b.grade}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={saving || loading}
          onClick={saveSchedules}
          className="inline-flex items-center gap-2 bg-[#C9A46B] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#050505] hover:bg-[#EDE6D6] disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" />
          {saving ? "Сохранение..." : "Сохранить график"}
        </button>
      </div>

      {message ? (
        <p className="border border-[#C9A46B]/40 bg-[#C9A46B]/10 px-4 py-2.5 text-xs text-[#C9A46B]">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-2.5 text-xs text-[#EDE6D6]">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка расписания...
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Weekly schedule */}
          <section className="space-y-3 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-7">
            <h2 className="mb-4 font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              ■ Регулярный график (Пн–Вс)
            </h2>

            <div className="space-y-2.5">
              {schedules.map((row, idx) => (
                <div
                  key={row.dayOfWeek}
                  className={cn(
                    "grid items-center gap-3 border p-3.5 sm:grid-cols-[130px_1fr]",
                    row.isWorkingDay
                      ? "border-white/10 bg-black/35"
                      : "border-white/5 bg-white/[0.01] opacity-60",
                  )}
                >
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      checked={row.isWorkingDay}
                      onChange={(e) =>
                        setSchedules((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, isWorkingDay: e.target.checked } : item,
                          ),
                        )
                      }
                      className="h-4 w-4 accent-[#C9A46B]"
                    />
                    <span className="text-[#EDE6D6]">{WEEKDAYS_FULL[row.dayOfWeek]}</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <input
                      type="time"
                      disabled={!row.isWorkingDay}
                      value={row.startTime}
                      onChange={(e) =>
                        setSchedules((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, startTime: e.target.value } : item,
                          ),
                        )
                      }
                      className="border border-white/12 bg-black px-2 py-1 text-[#EDE6D6]"
                    />
                    <span className="text-[#8E867B]">—</span>
                    <input
                      type="time"
                      disabled={!row.isWorkingDay}
                      value={row.endTime}
                      onChange={(e) =>
                        setSchedules((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, endTime: e.target.value } : item,
                          ),
                        )
                      }
                      className="border border-white/12 bg-black px-2 py-1 text-[#EDE6D6]"
                    />
                    <span className="ml-2 text-[10px] uppercase text-[#8E867B]">Обед:</span>
                    <input
                      type="time"
                      disabled={!row.isWorkingDay}
                      value={row.lunchStart ?? ""}
                      onChange={(e) =>
                        setSchedules((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, lunchStart: e.target.value || null }
                              : item,
                          ),
                        )
                      }
                      className="border border-white/12 bg-black px-2 py-1 text-[#EDE6D6]"
                    />
                    <span className="text-[#8E867B]">—</span>
                    <input
                      type="time"
                      disabled={!row.isWorkingDay}
                      value={row.lunchEnd ?? ""}
                      onChange={(e) =>
                        setSchedules((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, lunchEnd: e.target.value || null }
                              : item,
                          ),
                        )
                      }
                      className="border border-white/12 bg-black px-2 py-1 text-[#EDE6D6]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Exceptions */}
          <section className="space-y-6 border border-white/12 bg-[#0B0A09] p-6 lg:col-span-5">
            <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              ■ Исключения по датам
            </h2>

            <form onSubmit={addException} className="space-y-3 border-b border-white/10 pb-6">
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
                placeholder="Комментарий (например: съёмка, отпуск)"
                className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 bg-[#C9A46B] py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
              >
                <Plus className="h-3.5 w-3.5" /> Добавить исключение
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
                                : "bg-[#B83227]/20 text-[#B83227]",
                          )}
                        >
                          {exc.status}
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

                    <div className="flex items-center gap-1">
                      {exc.status === "PENDING" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setExcStatus(exc.id, "APPROVED")}
                            title="Одобрить"
                            className="inline-flex h-7 w-7 items-center justify-center border border-[#C9A46B]/50 text-[#C9A46B]"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExcStatus(exc.id, "REJECTED")}
                            title="Отклонить"
                            className="inline-flex h-7 w-7 items-center justify-center border border-[#B83227]/50 text-[#B83227]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => deleteExc(exc.id)}
                        title="Удалить"
                        className="inline-flex h-7 w-7 items-center justify-center border border-white/15 text-[#8E867B] hover:border-[#B83227] hover:text-[#B83227]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
