"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  List,
  Loader2,
  NotebookPen,
  X,
} from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { BOOKING_STATUS_LABELS } from "@/components/admin/types";
import type { BarberBookingItem, BarberClientCard } from "./types";

const STATUS_BADGE: Record<BarberBookingItem["status"], string> = {
  PENDING: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  CONFIRMED: "border-[#C9A46B]/50 bg-[#C9A46B]/15 text-[#C9A46B]",
  COMPLETED: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  CANCELLED: "border-white/15 bg-white/5 text-[#8E867B]",
  NO_SHOW: "border-[#B83227]/50 bg-[#B83227]/15 text-[#f29d96]",
};

function fmtDateTime(iso: string) {
  const dt = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Tashkent",
      day: "2-digit",
      month: "short",
    }).format(dt),
    dateKey: new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tashkent",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dt),
    time: new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Tashkent",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(dt),
  };
}

export function BarberBookingsTab() {
  const [range, setRange] = useState<"today" | "week" | "month" | "all">("all");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [bookings, setBookings] = useState<BarberBookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Client card modal state
  const [clientCard, setClientCard] = useState<BarberClientCard | null>(null);
  const [clientLoading, setClientLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSavedMsg, setNoteSavedMsg] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/barber/bookings?range=${range}`, { cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error || "Не удалось загрузить записи");
          return;
        }
        setError(null);
        setBookings(data.bookings ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Ошибка сети при загрузке записей");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range, refreshTick]);

  const setStatus = async (id: string, status: "COMPLETED" | "NO_SHOW") => {
    setError(null);
    const res = await fetch(`/api/barber/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Не удалось обновить статус");
      return;
    }
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const openClientCard = async (clientId: string) => {
    setClientLoading(true);
    setNoteSavedMsg(null);
    try {
      const res = await fetch(`/api/barber/clients/${clientId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось открыть карточку клиента");
        return;
      }
      setClientCard(data);
      setNoteDraft(data.myNote ?? "");
    } finally {
      setClientLoading(false);
    }
  };

  const saveClientNote = async () => {
    if (!clientCard) return;
    setSavingNote(true);
    setNoteSavedMsg(null);
    try {
      const res = await fetch(`/api/barber/clients/${clientCard.client.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNoteSavedMsg(data.error || "Ошибка сохранения");
        return;
      }
      setNoteSavedMsg("Заметка сохранена (видна только вам).");
      setBookings((prev) =>
        prev.map((b) =>
          b.client.id === clientCard.client.id
            ? { ...b, client: { ...b.client, myNote: data.note } }
            : b,
        ),
      );
    } finally {
      setSavingNote(false);
    }
  };

  const grouped = bookings.reduce<Record<string, BarberBookingItem[]>>((acc, b) => {
    const key = fmtDateTime(b.startsAt).dateKey;
    acc[key] = acc[key] ?? [];
    acc[key].push(b);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/12 bg-[#0B0A09] p-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["today", "Сегодня"],
              ["week", "Неделя"],
              ["month", "Месяц"],
              ["all", "Все записи"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setLoading(true);
                setRange(val);
              }}
              className={cn(
                "px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors",
                range === val
                  ? "bg-[#C9A46B] font-semibold text-[#050505]"
                  : "border border-white/12 text-[#EDE6D6]/80 hover:border-[#C9A46B]/60",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("list")}
            className={cn(
              "inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-[10px] uppercase",
              view === "list"
                ? "border-[#C9A46B] bg-[#C9A46B]/15 text-[#C9A46B]"
                : "border-white/12 text-[#8E867B]",
            )}
          >
            <List className="h-3.5 w-3.5" /> Список
          </button>
          <button
            type="button"
            onClick={() => setView("calendar")}
            className={cn(
              "inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-[10px] uppercase",
              view === "calendar"
                ? "border-[#C9A46B] bg-[#C9A46B]/15 text-[#C9A46B]"
                : "border-white/12 text-[#8E867B]",
            )}
          >
            <CalendarDays className="h-3.5 w-3.5" /> Календарь
          </button>
        </div>
      </div>

      {error ? (
        <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-2.5 text-xs">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка записей...
        </div>
      ) : bookings.length === 0 ? (
        <div className="border border-white/12 bg-[#0B0A09] p-12 text-center text-sm text-[#8E867B]">
          За выбранный период у вас пока нет записей.
        </div>
      ) : view === "list" ? (
        <div className="space-y-3">
          {bookings.map((bk) => {
            const dt = fmtDateTime(bk.startsAt);
            const canChange = bk.status === "CONFIRMED" || bk.status === "PENDING";
            return (
              <article
                key={bk.id}
                className="flex flex-col justify-between gap-4 border border-white/12 bg-[#0B0A09] p-5 md:flex-row md:items-center"
              >
                <div className="flex flex-wrap items-start gap-5">
                  <div className="min-w-[82px] border-r border-white/10 pr-4 font-mono">
                    <span className="block text-xs text-[#EDE6D6]">{dt.date}</span>
                    <span className="block text-lg text-[#C9A46B]">{dt.time}</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-2xl font-light text-[#EDE6D6]">
                        {bk.client.name}
                      </h3>
                      <span
                        className={cn(
                          "border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                          STATUS_BADGE[bk.status],
                        )}
                      >
                        {BOOKING_STATUS_LABELS[bk.status]}
                      </span>
                    </div>
                    <p className="text-xs text-[#8E867B]">
                      {bk.service.name} · {bk.durationMinutes} мин ·{" "}
                      <span className="font-mono text-[#EDE6D6]">
                        {formatPrice(bk.priceRub)}
                      </span>{" "}
                      · <span className="font-mono">{bk.client.phone}</span>
                    </p>
                    {bk.client.myNote ? (
                      <p className="inline-flex items-center gap-1.5 border border-[#C9A46B]/30 bg-[#C9A46B]/10 px-2.5 py-1 text-[11px] text-[#C9A46B]">
                        <NotebookPen className="h-3 w-3 shrink-0" />
                        {bk.client.myNote}
                      </p>
                    ) : null}
                    {bk.comment ? (
                      <p className="text-[11px] italic text-[#EDE6D6]/70">
                        Комментарий клиента: {bk.comment}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openClientCard(bk.client.id)}
                    className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 font-mono text-[10px] uppercase text-[#EDE6D6] hover:border-[#C9A46B] hover:text-[#C9A46B]"
                  >
                    <NotebookPen className="h-3 w-3" /> Карточка
                  </button>
                  {canChange ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setStatus(bk.id, "COMPLETED")}
                        className="border border-emerald-400/45 bg-emerald-400/10 px-3 py-2 font-mono text-[10px] uppercase text-emerald-300 hover:bg-emerald-400/20"
                      >
                        Завершить
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(bk.id, "NO_SHOW")}
                        className="border border-[#B83227]/45 bg-[#B83227]/10 px-3 py-2 font-mono text-[10px] uppercase text-[#f29d96] hover:bg-[#B83227]/20"
                      >
                        Неявка
                      </button>
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {Object.keys(grouped)
            .sort()
            .map((dateKey) => (
              <section
                key={dateKey}
                className="space-y-3 border border-white/12 bg-[#0B0A09] p-5"
              >
                <h3 className="font-mono text-xs tracking-[0.18em] uppercase text-[#C9A46B]">
                  {dateKey}
                </h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {grouped[dateKey].map((bk) => (
                    <button
                      key={bk.id}
                      type="button"
                      onClick={() => openClientCard(bk.client.id)}
                      className="space-y-2 border border-white/10 bg-black/40 p-4 text-left text-xs transition-colors hover:border-[#C9A46B]/60"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm text-[#EDE6D6]">
                          {fmtDateTime(bk.startsAt).time}
                        </span>
                        <span
                          className={cn(
                            "border px-2 py-0.5 font-mono text-[9px] uppercase",
                            STATUS_BADGE[bk.status],
                          )}
                        >
                          {BOOKING_STATUS_LABELS[bk.status]}
                        </span>
                      </div>
                      <p className="font-serif text-xl text-[#EDE6D6]">{bk.client.name}</p>
                      <p className="text-[#8E867B]">{bk.service.name}</p>
                      <p className="font-mono text-[#C9A46B]">{formatPrice(bk.priceRub)}</p>
                    </button>
                  ))}
                </div>
              </section>
            ))}
        </div>
      )}

      {/* Client Card Modal */}
      {clientLoading || clientCard ? (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <div className="mx-auto my-8 w-full max-w-2xl space-y-6 border border-white/15 bg-[#0B0A09] p-6 sm:p-8">
            {clientLoading && !clientCard ? (
              <div className="flex items-center justify-center gap-3 py-12 font-mono text-xs uppercase text-[#8E867B]">
                <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка карточки...
              </div>
            ) : clientCard ? (
              <>
                <div className="flex items-start justify-between border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B]">
                      ■ Карточка клиента
                    </p>
                    <h3 className="font-serif text-4xl font-light text-[#EDE6D6]">
                      {clientCard.client.name}
                    </h3>
                    <p className="font-mono text-xs text-[#8E867B]">
                      {clientCard.client.phone}
                      {clientCard.client.telegramUsername
                        ? ` · @${clientCard.client.telegramUsername}`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClientCard(null)}
                    aria-label="Закрыть карточку клиента"
                    className="text-[#8E867B] hover:text-[#EDE6D6]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Private barber notes */}
                <div className="space-y-3">
                  <label className="block space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B]">
                      Приватные заметки о стрижке (видны только вам)
                    </span>
                    <textarea
                      rows={4}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Например: насадка 3 мм на виски, предпочитает тишину, эспрессо без сахара..."
                      className="w-full border border-white/15 bg-black/60 px-4 py-3 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#C9A46B]">{noteSavedMsg ?? ""}</span>
                    <button
                      type="button"
                      disabled={savingNote}
                      onClick={saveClientNote}
                      className="inline-flex items-center gap-2 bg-[#C9A46B] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6] disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {savingNote ? "Сохранение..." : "Сохранить заметку"}
                    </button>
                  </div>
                </div>

                {/* Visit history */}
                <div className="space-y-3 border-t border-white/10 pt-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                    История визитов ({clientCard.visits.length})
                  </p>
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {clientCard.visits.map((v) => {
                      const dt = fmtDateTime(v.startsAt);
                      return (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 border border-white/10 bg-black/40 p-3 text-xs"
                        >
                          <div>
                            <p className="text-[#EDE6D6]">
                              {v.serviceName}{" "}
                              <span className="text-[#8E867B]">
                                · {v.barberName}
                                {v.isMine ? " (вы)" : ""}
                              </span>
                            </p>
                            <p className="font-mono text-[10px] text-[#8E867B]">
                              {dt.date} · {dt.time}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[#C9A46B]">
                              {formatPrice(v.priceRub)}
                            </span>
                            <span
                              className={cn(
                                "border px-2 py-0.5 font-mono text-[9px] uppercase",
                                STATUS_BADGE[v.status],
                              )}
                            >
                              {BOOKING_STATUS_LABELS[v.status]}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
