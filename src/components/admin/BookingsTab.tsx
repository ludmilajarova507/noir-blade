"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, List, Loader2, Plus, Search, X } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import {
  BOOKING_STATUS_LABELS,
  type AdminBarber,
  type AdminBooking,
  type AdminService,
} from "./types";
import type { DayAvailability } from "@/lib/types";

const STATUS_BADGE: Record<AdminBooking["status"], string> = {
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

export function BookingsTab({
  barbers,
  services,
}: {
  barbers: AdminBarber[];
  services: AdminService[];
}) {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"table" | "calendar">("table");
  const [filterBarber, setFilterBarber] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newBarberId, setNewBarberId] = useState(barbers[0]?.id ?? "");
  const [newServiceId, setNewServiceId] = useState(services[0]?.id ?? "");
  const [newDays, setNewDays] = useState<DayAvailability[]>([]);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("+998 ");
  const [newComment, setNewComment] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);

  // Reschedule modal
  const [reschedTarget, setReschedTarget] = useState<AdminBooking | null>(null);
  const [reschedDays, setReschedDays] = useState<DayAvailability[]>([]);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTime, setReschedTime] = useState("");
  const [reschedBarberId, setReschedBarberId] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (filterBarber) sp.set("barberId", filterBarber);
      if (filterStatus) sp.set("status", filterStatus);
      if (search.trim()) sp.set("search", search.trim());
      const res = await fetch(`/api/admin/bookings?${sp.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setBookings(data.bookings ?? []);
    } finally {
      setLoading(false);
    }
  }, [filterBarber, filterStatus, search]);

  useEffect(() => {
    let cancelled = false;
    const sp = new URLSearchParams();
    if (filterBarber) sp.set("barberId", filterBarber);
    if (filterStatus) sp.set("status", filterStatus);
    if (search.trim()) sp.set("search", search.trim());
    fetch(`/api/admin/bookings?${sp.toString()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setBookings(data.bookings ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filterBarber, filterStatus, search]);

  useEffect(() => {
    if (!createOpen || !newBarberId || !newServiceId) return;
    let cancel = false;
    fetch(
      `/api/slots?barberId=${encodeURIComponent(newBarberId)}&serviceId=${encodeURIComponent(newServiceId)}&days=10`,
      { cache: "no-store" },
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancel) return;
        const days: DayAvailability[] = data.days ?? [];
        setNewDays(days);
        const first = days.find((d) => !d.isDayOff && d.slots.some((s) => s.available));
        setNewDate(first?.dateISO ?? days[0]?.dateISO ?? "");
        setNewTime("");
      });
    return () => {
      cancel = true;
    };
  }, [createOpen, newBarberId, newServiceId]);

  useEffect(() => {
    if (!reschedTarget || !reschedBarberId) return;
    let cancel = false;
    fetch(
      `/api/slots?barberId=${encodeURIComponent(reschedBarberId)}&serviceId=${encodeURIComponent(reschedTarget.service.id)}&days=10`,
      { cache: "no-store" },
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancel) return;
        const days: DayAvailability[] = data.days ?? [];
        setReschedDays(days);
        const first = days.find((d) => !d.isDayOff && d.slots.some((s) => s.available));
        setReschedDate(first?.dateISO ?? days[0]?.dateISO ?? "");
        setReschedTime("");
      });
    return () => {
      cancel = true;
    };
  }, [reschedTarget, reschedBarberId]);

  const setStatus = async (id: string, status: AdminBooking["status"]) => {
    setActionError(null);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json();
      setActionError(data.error || "Не удалось обновить статус");
      return;
    }
    loadBookings();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    const res = await fetch("/api/admin/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barberId: newBarberId,
        serviceId: newServiceId,
        dateISO: newDate,
        time: newTime,
        clientName: newName,
        clientPhone: newPhone,
        comment: newComment || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setModalError(data.error || "Ошибка создания записи");
      if (res.status === 409 && Array.isArray(data.freshSlots)) {
        setNewDays((prev) =>
          prev.map((d) => (d.dateISO === newDate ? { ...d, slots: data.freshSlots } : d)),
        );
        setNewTime("");
      }
      return;
    }
    setCreateOpen(false);
    setNewName("");
    setNewPhone("+998 ");
    setNewComment("");
    loadBookings();
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedTarget) return;
    setModalError(null);
    const res = await fetch(`/api/admin/bookings/${reschedTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barberId: reschedBarberId,
        dateISO: reschedDate,
        time: reschedTime,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setModalError(data.error || "Ошибка переноса");
      if (res.status === 409 && Array.isArray(data.freshSlots)) {
        setReschedDays((prev) =>
          prev.map((d) =>
            d.dateISO === reschedDate ? { ...d, slots: data.freshSlots } : d,
          ),
        );
        setReschedTime("");
      }
      return;
    }
    setReschedTarget(null);
    loadBookings();
  };

  const groupedByDate = bookings.reduce<Record<string, AdminBooking[]>>((acc, bk) => {
    const key = fmtDateTime(bk.startsAt).dateKey;
    acc[key] = acc[key] ?? [];
    acc[key].push(bk);
    return acc;
  }, {});

  const newActiveDay = newDays.find((d) => d.dateISO === newDate);
  const reschedActiveDay = reschedDays.find((d) => d.dateISO === reschedDate);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/12 bg-[#0B0A09] p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8E867B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Имя, +998, токен..."
              className="border border-white/15 bg-black/60 py-2 pl-9 pr-3 text-xs text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
            />
          </div>

          <select
            value={filterBarber}
            onChange={(e) => setFilterBarber(e.target.value)}
            className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
          >
            <option value="">Все мастера</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
          >
            <option value="">Все статусы</option>
            {Object.entries(BOOKING_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("table")}
            className={cn(
              "inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-[10px] uppercase",
              view === "table"
                ? "border-[#C9A46B] bg-[#C9A46B]/15 text-[#C9A46B]"
                : "border-white/12 text-[#8E867B]",
            )}
          >
            <List className="h-3.5 w-3.5" /> Таблица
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
          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 bg-[#C9A46B] px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
          >
            <Plus className="h-3.5 w-3.5" /> Запись
          </button>
        </div>
      </div>

      {actionError ? (
        <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-2.5 text-xs">
          {actionError}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка записей...
        </div>
      ) : view === "table" ? (
        <div className="overflow-x-auto border border-white/12 bg-[#0B0A09]">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E867B]">
                <th className="p-4">Дата / время</th>
                <th className="p-4">Клиент</th>
                <th className="p-4">Мастер / услуга</th>
                <th className="p-4">Сумма</th>
                <th className="p-4">Статус</th>
                <th className="p-4 text-right">Действия</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((bk) => {
                const dt = fmtDateTime(bk.startsAt);
                return (
                  <tr key={bk.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="p-4 font-mono">
                      <span className="text-[#EDE6D6]">{dt.date}</span>
                      <span className="block text-[#C9A46B]">{dt.time}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-[#EDE6D6]">{bk.client.name}</span>
                      <span className="block font-mono text-[11px] text-[#8E867B]">
                        {bk.client.phone}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-[#EDE6D6]">{bk.barber.name}</span>
                      <span className="block text-[#8E867B]">{bk.service.name}</span>
                    </td>
                    <td className="p-4 font-mono text-[#EDE6D6]">
                      {formatPrice(bk.priceRub)}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "inline-block border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                          STATUS_BADGE[bk.status],
                        )}
                      >
                        {BOOKING_STATUS_LABELS[bk.status]}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5 font-mono text-[9px] uppercase">
                        <button
                          type="button"
                          onClick={() => setStatus(bk.id, "COMPLETED")}
                          className="border border-emerald-400/40 px-2 py-1 text-emerald-300 hover:bg-emerald-400/15"
                        >
                          Заверш.
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatus(bk.id, "NO_SHOW")}
                          className="border border-[#B83227]/40 px-2 py-1 text-[#f29d96] hover:bg-[#B83227]/15"
                        >
                          Неявка
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setReschedBarberId(bk.barber.id);
                            setReschedTarget(bk);
                          }}
                          className="border border-[#C9A46B]/40 px-2 py-1 text-[#C9A46B] hover:bg-[#C9A46B]/15"
                        >
                          Перенос
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatus(bk.id, "CANCELLED")}
                          className="border border-white/15 px-2 py-1 text-[#8E867B] hover:text-[#EDE6D6]"
                        >
                          Отм.
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(groupedByDate)
            .sort()
            .map((dateKey) => (
              <div key={dateKey} className="border border-white/12 bg-[#0B0A09] p-5 space-y-3">
                <h3 className="font-mono text-xs tracking-[0.18em] uppercase text-[#C9A46B]">
                  {dateKey}
                </h3>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {groupedByDate[dateKey]
                    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
                    .map((bk) => (
                      <div
                        key={bk.id}
                        className="border border-white/10 bg-black/40 p-4 space-y-2 text-xs"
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
                        <p className="text-[#EDE6D6]">{bk.client.name}</p>
                        <p className="text-[#8E867B]">
                          {bk.barber.name} · {bk.service.name}
                        </p>
                        <p className="font-mono text-[#C9A46B]">{formatPrice(bk.priceRub)}</p>
                      </div>
                    ))}
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Manual booking modal */}
      {createOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg space-y-4 border border-white/15 bg-[#0B0A09] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-3xl font-light text-[#EDE6D6]">Новая запись</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-[#8E867B] hover:text-[#EDE6D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={newBarberId}
                onChange={(e) => setNewBarberId(e.target.value)}
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              >
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={newServiceId}
                onChange={(e) => setNewServiceId(e.target.value)}
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatPrice(s.priceRub)})
                  </option>
                ))}
              </select>
            </div>

            <select
              value={newDate}
              onChange={(e) => {
                setNewDate(e.target.value);
                setNewTime("");
              }}
              className="w-full border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
            >
              {newDays.map((d) => (
                <option key={d.dateISO} value={d.dateISO}>
                  {d.dateISO} ({d.weekdayShort}){d.isDayOff ? " — выходной" : ""}
                </option>
              ))}
            </select>

            <div className="grid max-h-36 grid-cols-5 gap-1.5 overflow-y-auto">
              {(newActiveDay?.slots ?? []).map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  onClick={() => setNewTime(s.time)}
                  className={cn(
                    "border py-1.5 font-mono text-[11px]",
                    newTime === s.time
                      ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                      : s.available
                        ? "border-white/15 text-[#EDE6D6]"
                        : "cursor-not-allowed border-white/5 text-[#8E867B]/35 line-through",
                  )}
                >
                  {s.time}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Имя клиента"
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              />
              <input
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+998 90 123-45-67"
                className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
              />
            </div>

            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Комментарий администратора"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />

            {modalError ? (
              <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-3 py-2 text-xs">
                {modalError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!newTime}
              className="w-full bg-[#C9A46B] py-3 font-mono text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] disabled:opacity-40"
            >
              Создать запись
            </button>
          </form>
        </div>
      ) : null}

      {/* Reschedule modal */}
      {reschedTarget ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleReschedule}
            className="w-full max-w-md space-y-4 border border-white/15 bg-[#0B0A09] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-light text-[#EDE6D6]">
                Перенос: {reschedTarget.client.name}
              </h3>
              <button
                type="button"
                onClick={() => setReschedTarget(null)}
                className="text-[#8E867B] hover:text-[#EDE6D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <select
              value={reschedBarberId}
              onChange={(e) => setReschedBarberId(e.target.value)}
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            >
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={reschedDate}
              onChange={(e) => {
                setReschedDate(e.target.value);
                setReschedTime("");
              }}
              className="w-full border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
            >
              {reschedDays.map((d) => (
                <option key={d.dateISO} value={d.dateISO}>
                  {d.dateISO} ({d.weekdayShort}){d.isDayOff ? " — выходной" : ""}
                </option>
              ))}
            </select>

            <div className="grid max-h-40 grid-cols-4 gap-1.5 overflow-y-auto">
              {(reschedActiveDay?.slots ?? []).map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  onClick={() => setReschedTime(s.time)}
                  className={cn(
                    "border py-1.5 font-mono text-[11px]",
                    reschedTime === s.time
                      ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                      : s.available
                        ? "border-white/15 text-[#EDE6D6]"
                        : "cursor-not-allowed border-white/5 text-[#8E867B]/35 line-through",
                  )}
                >
                  {s.time}
                </button>
              ))}
            </div>

            {modalError ? (
              <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-3 py-2 text-xs">
                {modalError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!reschedTime}
              className="w-full bg-[#C9A46B] py-3 font-mono text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] disabled:opacity-40"
            >
              Подтвердить перенос
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
