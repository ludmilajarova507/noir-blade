"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Scissors,
  X,
} from "lucide-react";
import { SHOP_INFO } from "@/lib/mock-data";
import type { BarberProfile, DayAvailability, ServiceItem } from "@/lib/types";
import { cn, formatDuration, formatPrice } from "@/lib/utils";

interface TgBookingItem {
  id: string;
  token: string;
  startsAt: string;
  endsAt: string;
  priceRub: number;
  durationMinutes: number;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  barber: { id: string; slug: string; name: string; grade: string; photoUrl: string };
  service: { id: string; slug: string; name: string };
}

interface TelegramWebAppInstance {
  initData?: string;
  ready?: () => void;
  expand?: () => void;
  themeParams?: {
    bg_color?: string;
    secondary_bg_color?: string;
    text_color?: string;
    hint_color?: string;
    button_color?: string;
    button_text_color?: string;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebAppInstance };
  }
}

const STATUS_RU: Record<TgBookingItem["status"], string> = {
  PENDING: "Ожидает",
  CONFIRMED: "Подтверждена",
  COMPLETED: "Завершена",
  CANCELLED: "Отменена",
  NO_SHOW: "Неявка",
};

function fmtDateTime(iso: string) {
  const dt = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Tashkent",
      day: "2-digit",
      month: "short",
    }).format(dt),
    time: new Intl.DateTimeFormat("ru-RU", {
      timeZone: "Asia/Tashkent",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(dt),
  };
}

export function MiniAppShell() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "bookings" ? "bookings" : "book";
  const initialReschedId = searchParams.get("reschedule");

  const [tab, setTab] = useState<"book" | "bookings" | "contacts">(initialTab);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [initDataHeader, setInitDataHeader] = useState<string>("");
  const [isDemo, setIsDemo] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [barbers, setBarbers] = useState<BarberProfile[]>([]);
  const [bookings, setBookings] = useState<TgBookingItem[]>([]);

  // Booking flow
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [serviceSlug, setServiceSlug] = useState("");
  const [barberSlug, setBarberSlug] = useState("");
  const [days, setDays] = useState<DayAvailability[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("+998 ");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  // Reschedule modal
  const [reschedBooking, setReschedBooking] = useState<TgBookingItem | null>(null);
  const [reschedDays, setReschedDays] = useState<DayAvailability[]>([]);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTime, setReschedTime] = useState("");
  const [reschedError, setReschedError] = useState<string | null>(null);

  const buildHeaders = (rawInitData: string): Record<string, string> => {
    if (rawInitData) return { "X-Telegram-Init-Data": rawInitData };
    return { "X-Telegram-Demo-User": "1" };
  };

  useEffect(() => {
    let cancelled = false;
    const wa = window.Telegram?.WebApp;
    wa?.ready?.();
    wa?.expand?.();

    const tp = wa?.themeParams;
    if (tp && rootRef.current) {
      rootRef.current.style.setProperty("--tg-bg", tp.bg_color || "#050505");
      rootRef.current.style.setProperty("--tg-card", tp.secondary_bg_color || "#12100E");
      rootRef.current.style.setProperty("--tg-text", tp.text_color || "#EDE6D6");
      rootRef.current.style.setProperty("--tg-hint", tp.hint_color || "#8E867B");
      rootRef.current.style.setProperty("--tg-accent", tp.button_color || "#C9A46B");
      rootRef.current.style.setProperty("--tg-accent-text", tp.button_text_color || "#050505");
    }

    const raw = wa?.initData || "";

    fetch("/api/tg/bootstrap", {
      headers: buildHeaders(raw),
      cache: "no-store",
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        setInitDataHeader(raw);
        if (!ok) {
          setLoadError(data.error || "Не удалось загрузить Mini App");
          return;
        }
        setIsDemo(Boolean(data.isDemo));
        setServices(data.services ?? []);
        setBarbers(data.barbers ?? []);
        setBookings(data.bookings ?? []);
        setServiceSlug(data.services?.[0]?.slug ?? "");
        setBarberSlug(data.barbers?.[0]?.slug ?? "");
        setClientName(
          data.client?.name ||
            `${data.telegramUser?.firstName ?? ""} ${data.telegramUser?.lastName ?? ""}`.trim(),
        );
        if (data.client?.phone) setClientPhone(data.client.phone);
        if (initialReschedId) {
          const target = (data.bookings ?? []).find(
            (b: TgBookingItem) => b.id === initialReschedId,
          );
          if (target) {
            setTab("bookings");
            setReschedBooking(target);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError("Ошибка сети");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialReschedId]);

  useEffect(() => {
    if (!barberSlug || !serviceSlug || step !== 3) return;
    let cancelled = false;
    fetch(
      `/api/slots?barberSlug=${encodeURIComponent(barberSlug)}&serviceSlug=${encodeURIComponent(serviceSlug)}&days=7`,
      { cache: "no-store" },
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list: DayAvailability[] = data.days ?? [];
        setDays(list);
        const first = list.find((d) => !d.isDayOff && d.slots.some((s) => s.available));
        setSelectedDate(first?.dateISO ?? list[0]?.dateISO ?? "");
        setSelectedTime("");
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [barberSlug, serviceSlug, step]);

  useEffect(() => {
    if (!reschedBooking) return;
    let cancelled = false;
    fetch(
      `/api/slots?barberId=${encodeURIComponent(reschedBooking.barber.id)}&serviceId=${encodeURIComponent(reschedBooking.service.id)}&days=7`,
      { cache: "no-store" },
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list: DayAvailability[] = data.days ?? [];
        setReschedDays(list);
        const first = list.find((d) => !d.isDayOff && d.slots.some((s) => s.available));
        setReschedDate(first?.dateISO ?? list[0]?.dateISO ?? "");
        setReschedTime("");
      });
    return () => {
      cancelled = true;
    };
  }, [reschedBooking]);

  const reloadBookings = async () => {
    const res = await fetch("/api/tg/bookings", {
      headers: buildHeaders(initDataHeader),
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings ?? []);
    }
  };

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tg/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildHeaders(initDataHeader),
        },
        body: JSON.stringify({
          barberSlug,
          serviceSlug,
          dateISO: selectedDate,
          time: selectedTime,
          clientName: clientName.trim(),
          clientPhone,
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        if (Array.isArray(data.freshSlots)) {
          setDays((prev) =>
            prev.map((d) =>
              d.dateISO === selectedDate ? { ...d, slots: data.freshSlots } : d,
            ),
          );
        }
        setSelectedTime("");
        setFormError(data.error || "Этот слот уже занят. Выберите другое время.");
        setStep(3);
        return;
      }
      if (!res.ok) {
        setFormError(data.error || "Не удалось оформить запись");
        return;
      }
      setCreatedToken(data.booking.token);
      setStep(5);
      await reloadBookings();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    await fetch(`/api/tg/bookings/${id}`, {
      method: "DELETE",
      headers: buildHeaders(initDataHeader),
    });
    await reloadBookings();
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedBooking || !reschedTime) return;
    setReschedError(null);
    const res = await fetch(`/api/tg/bookings/${reschedBooking.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...buildHeaders(initDataHeader),
      },
      body: JSON.stringify({ dateISO: reschedDate, time: reschedTime }),
    });
    const data = await res.json();
    if (!res.ok) {
      setReschedError(data.error || "Не удалось перенести");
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
    setReschedBooking(null);
    await reloadBookings();
  };

  const activeDay = days.find((d) => d.dateISO === selectedDate);
  const activeReschedDay = reschedDays.find((d) => d.dateISO === reschedDate);
  const currentService = services.find((s) => s.slug === serviceSlug);
  const currentBarber = barbers.find((b) => b.slug === barberSlug);

  return (
    <div
      ref={rootRef}
      style={{
        backgroundColor: "var(--tg-bg, #050505)",
        color: "var(--tg-text, #EDE6D6)",
      }}
      className="mx-auto min-h-screen max-w-md px-4 pb-28 pt-5"
    >
      {/* Compact Mini App header */}
      <header className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#C9A46B]">
            NOIR &amp; BLADE
          </p>
          <p className="text-[11px] opacity-65">Ташкент · Онлайн-запись</p>
        </div>
        {isDemo ? (
          <span className="border border-white/15 px-2 py-0.5 font-mono text-[9px] uppercase opacity-70">
            Превью
          </span>
        ) : null}
      </header>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-24 font-mono text-xs uppercase opacity-70">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка...
        </div>
      ) : loadError ? (
        <div className="border border-[#B83227]/60 bg-[#B83227]/15 p-5 text-xs">
          {loadError}
        </div>
      ) : (
        <>
          {tab === "book" ? (
            <div className="space-y-4">
              {step === 1 ? (
                <>
                  <h1 className="font-serif text-3xl font-light">Выберите услугу</h1>
                  <div className="space-y-2.5">
                    {services.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setServiceSlug(s.slug);
                          setStep(2);
                        }}
                        style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                        className="flex w-full items-center justify-between border border-white/10 p-4 text-left transition-colors active:border-[#C9A46B]"
                      >
                        <div>
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="mt-0.5 font-mono text-[10px] opacity-60">
                            {formatDuration(s.durationMinutes)}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[#C9A46B]">
                          {formatPrice(s.priceRub)}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {step === 2 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase opacity-70"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Назад к услугам
                  </button>
                  <h1 className="font-serif text-3xl font-light">Выберите мастера</h1>
                  <div className="space-y-2.5">
                    {barbers.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setBarberSlug(b.slug);
                          setSlotsLoading(true);
                          setStep(3);
                        }}
                        style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                        className="flex w-full items-center gap-3 border border-white/10 p-3 text-left active:border-[#C9A46B]"
                      >
                        <img
                          src={b.photoUrl}
                          alt={b.name}
                          className="h-16 w-14 shrink-0 object-cover object-top"
                        />
                        <div className="flex-1">
                          <p className="font-serif text-xl">{b.name}</p>
                          <p className="font-mono text-[10px] uppercase text-[#C9A46B]">
                            {b.grade} · ★ {b.rating.toFixed(2)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase opacity-70"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Назад к мастерам
                  </button>
                  <h1 className="font-serif text-3xl font-light">Дата и время</h1>
                  {formError ? (
                    <p className="border border-[#B83227]/60 bg-[#B83227]/15 p-3 text-xs">
                      {formError}
                    </p>
                  ) : null}
                  {slotsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-12 font-mono text-xs opacity-70">
                      <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка слотов...
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {days.map((d) => (
                          <button
                            key={d.dateISO}
                            type="button"
                            disabled={d.isDayOff}
                            onClick={() => {
                              setSelectedDate(d.dateISO);
                              setSelectedTime("");
                            }}
                            style={
                              selectedDate === d.dateISO
                                ? {
                                    backgroundColor: "var(--tg-accent, #C9A46B)",
                                    color: "var(--tg-accent-text, #050505)",
                                  }
                                : { backgroundColor: "var(--tg-card, #12100E)" }
                            }
                            className="flex min-w-[62px] shrink-0 flex-col items-center border border-white/10 py-2 disabled:opacity-35"
                          >
                            <span className="font-mono text-[9px] uppercase">{d.weekdayShort}</span>
                            <span className="font-serif text-xl">{d.dayNumber}</span>
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {(activeDay?.slots ?? []).map((s) => (
                          <button
                            key={s.time}
                            type="button"
                            disabled={!s.available}
                            onClick={() => setSelectedTime(s.time)}
                            style={
                              selectedTime === s.time
                                ? {
                                    backgroundColor: "var(--tg-accent, #C9A46B)",
                                    color: "var(--tg-accent-text, #050505)",
                                  }
                                : { backgroundColor: "var(--tg-card, #12100E)" }
                            }
                            className="border border-white/10 py-2.5 font-mono text-xs disabled:opacity-30 disabled:line-through"
                          >
                            {s.time}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        disabled={!selectedTime}
                        onClick={() => setStep(4)}
                        style={{
                          backgroundColor: "var(--tg-accent, #C9A46B)",
                          color: "var(--tg-accent-text, #050505)",
                        }}
                        className="mt-3 w-full py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] disabled:opacity-40"
                      >
                        Далее
                      </button>
                    </>
                  )}
                </>
              ) : null}

              {step === 4 ? (
                <form onSubmit={submitBooking} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase opacity-70"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Назад ко времени
                  </button>
                  <h1 className="font-serif text-3xl font-light">Подтверждение</h1>
                  <div
                    style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                    className="space-y-1 border border-white/10 p-4 text-xs"
                  >
                    <p className="font-serif text-xl">{currentService?.name}</p>
                    <p className="opacity-75">{currentBarber?.name}</p>
                    <p className="font-mono text-[#C9A46B]">
                      {selectedDate} · {selectedTime}
                    </p>
                  </div>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ваше имя"
                    className="w-full border border-white/15 bg-black/50 px-3.5 py-3 text-sm outline-none focus:border-[#C9A46B]"
                  />
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+998 90 123-45-67"
                    className="w-full border border-white/15 bg-black/50 px-3.5 py-3 font-mono text-sm outline-none focus:border-[#C9A46B]"
                  />
                  {formError ? (
                    <p className="border border-[#B83227]/60 bg-[#B83227]/15 p-3 text-xs">
                      {formError}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      backgroundColor: "var(--tg-accent, #C9A46B)",
                      color: "var(--tg-accent-text, #050505)",
                    }}
                    className="w-full py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    {submitting ? "Бронируем..." : "Подтвердить запись"}
                  </button>
                </form>
              ) : null}

              {step === 5 ? (
                <div
                  style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                  className="space-y-4 border border-[#C9A46B]/50 p-6 text-center"
                >
                  <Check className="mx-auto h-9 w-9 text-[#C9A46B]" />
                  <h2 className="font-serif text-3xl font-light">Вы записаны!</h2>
                  <p className="font-mono text-xs text-[#C9A46B]">
                    {selectedDate} · {selectedTime}
                  </p>
                  <p className="text-xs opacity-75">Код брони: {createdToken}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setTab("bookings");
                    }}
                    className="w-full border border-[#C9A46B] py-3 font-mono text-xs uppercase text-[#C9A46B]"
                  >
                    Перейти к моим записям
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "bookings" ? (
            <div className="space-y-4">
              <h1 className="font-serif text-3xl font-light">Мои записи</h1>
              {bookings.length === 0 ? (
                <div
                  style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                  className="border border-white/10 p-8 text-center text-xs opacity-75"
                >
                  Записей пока нет.
                </div>
              ) : (
                bookings.map((bk) => {
                  const dt = fmtDateTime(bk.startsAt);
                  const canModify = bk.status === "CONFIRMED" || bk.status === "PENDING";
                  return (
                    <article
                      key={bk.id}
                      style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                      className="space-y-3 border border-white/10 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-serif text-xl">{bk.service.name}</p>
                          <p className="text-xs opacity-75">{bk.barber.name}</p>
                        </div>
                        <span className="border border-white/15 px-2 py-0.5 font-mono text-[9px] uppercase text-[#C9A46B]">
                          {STATUS_RU[bk.status]}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#C9A46B]" />
                          {dt.date} · {dt.time}
                        </span>
                        <span className="text-[#C9A46B]">{formatPrice(bk.priceRub)}</span>
                      </div>
                      {canModify ? (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReschedError(null);
                              setReschedBooking(bk);
                            }}
                            className="border border-[#C9A46B]/50 py-2 font-mono text-[10px] uppercase text-[#C9A46B]"
                          >
                            Перенести
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(bk.id)}
                            className="border border-[#B83227]/50 py-2 font-mono text-[10px] uppercase text-[#f29d96]"
                          >
                            Отменить
                          </button>
                        </div>
                      ) : null}
                    </article>
                  );
                })
              )}
            </div>
          ) : null}

          {tab === "contacts" ? (
            <div className="space-y-4">
              <h1 className="font-serif text-3xl font-light">Контакты</h1>
              <div
                style={{ backgroundColor: "var(--tg-card, #12100E)" }}
                className="space-y-4 border border-white/10 p-5 text-sm"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A46B]" />
                  <div>
                    <p>{SHOP_INFO.address}</p>
                    <p className="text-xs opacity-65">{SHOP_INFO.metro}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs">
                  <Clock className="h-4 w-4 text-[#C9A46B]" />
                  <span>{SHOP_INFO.hours}</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs">
                  <Phone className="h-4 w-4 text-[#C9A46B]" />
                  <a href={SHOP_INFO.phoneHref}>{SHOP_INFO.phone}</a>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <a
                    href={SHOP_INFO.yandexMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 border border-white/15 py-2.5 font-mono text-[10px] uppercase"
                  >
                    Яндекс Карты <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href={SHOP_INFO.twoGisUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 border border-white/15 py-2.5 font-mono text-[10px] uppercase"
                  >
                    2ГИС <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* Reschedule modal */}
      {reschedBooking ? (
        <div className="fixed inset-0 z-50 flex items-end bg-black/80 p-3 backdrop-blur-sm">
          <form
            onSubmit={handleRescheduleSubmit}
            style={{ backgroundColor: "var(--tg-card, #12100E)" }}
            className="w-full space-y-4 border border-white/15 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="font-serif text-2xl">Перенос записи</p>
              <button type="button" onClick={() => setReschedBooking(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {reschedDays.map((d) => (
                <button
                  key={d.dateISO}
                  type="button"
                  disabled={d.isDayOff}
                  onClick={() => {
                    setReschedDate(d.dateISO);
                    setReschedTime("");
                  }}
                  className={cn(
                    "min-w-[56px] border py-2 font-mono text-[10px]",
                    reschedDate === d.dateISO
                      ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                      : "border-white/15",
                  )}
                >
                  {d.weekdayShort} {d.dayNumber}
                </button>
              ))}
            </div>
            <div className="grid max-h-40 grid-cols-4 gap-1.5 overflow-y-auto">
              {(activeReschedDay?.slots ?? []).map((s) => (
                <button
                  key={s.time}
                  type="button"
                  disabled={!s.available}
                  onClick={() => setReschedTime(s.time)}
                  className={cn(
                    "border py-2 font-mono text-xs",
                    reschedTime === s.time
                      ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                      : s.available
                        ? "border-white/15"
                        : "opacity-30 line-through",
                  )}
                >
                  {s.time}
                </button>
              ))}
            </div>
            {reschedError ? (
              <p className="border border-[#B83227]/60 bg-[#B83227]/15 p-2 text-xs">
                {reschedError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={!reschedTime}
              style={{
                backgroundColor: "var(--tg-accent, #C9A46B)",
                color: "var(--tg-accent-text, #050505)",
              }}
              className="w-full py-3 font-mono text-xs font-semibold uppercase disabled:opacity-40"
            >
              Подтвердить перенос
            </button>
          </form>
        </div>
      ) : null}

      {/* Bottom mobile navigation with safe-area padding */}
      <nav
        aria-label="Навигация Mini App"
        style={{ backgroundColor: "var(--tg-card, #0E0C0A)" }}
        className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-md grid-cols-3 border-t border-white/10 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        {(
          [
            ["book", "Записаться", Scissors],
            ["bookings", "Мои записи", CalendarDays],
            ["contacts", "Контакты", MapPin],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "flex flex-col items-center gap-1 py-3 font-mono text-[9px] uppercase tracking-[0.14em]",
              tab === id ? "text-[#C9A46B]" : "opacity-60",
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
