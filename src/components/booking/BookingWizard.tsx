"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  Scissors,
  Send,
  Star,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SHOP_INFO } from "@/lib/mock-data";
import type { BarberProfile, DayAvailability, ServiceItem } from "@/lib/types";
import { cn, formatDuration, formatPrice } from "@/lib/utils";

const STEPS = [
  { num: 1, label: "Услуга" },
  { num: 2, label: "Мастер" },
  { num: 3, label: "Дата и время" },
  { num: 4, label: "Контакты" },
  { num: 5, label: "Готово" },
];

interface BookingWizardProps {
  services: ServiceItem[];
  barbers: BarberProfile[];
}

function getPriceInfo(barber: BarberProfile, service: ServiceItem) {
  const override = barber.servicesPricing.find((p) => p.serviceSlug === service.slug);
  return {
    priceRub: override?.priceRub ?? service.priceRub,
    durationMinutes: override?.durationMinutes ?? service.durationMinutes,
  };
}

export function BookingWizard({ services, barbers }: BookingWizardProps) {
  const searchParams = useSearchParams();
  const initialServiceSlug = searchParams.get("service");
  const initialBarberSlug = searchParams.get("barber");
  const initialDate = searchParams.get("date");
  const initialTime = searchParams.get("time");

  const validService = initialServiceSlug
    ? services.find((s) => s.slug === initialServiceSlug)
    : undefined;
  const validBarber = initialBarberSlug
    ? barbers.find((b) => b.slug === initialBarberSlug)
    : undefined;

  const [step, setStep] = useState<number>(() => {
    if (validService && validBarber && initialDate && initialTime) return 4;
    if (validService && validBarber) return 3;
    if (validService) return 2;
    return 1;
  });

  const [serviceSlug, setServiceSlug] = useState<string>(
    validService?.slug ?? services[0]?.slug ?? "",
  );
  const [barberSlug, setBarberSlug] = useState<string>(
    validBarber?.slug ?? barbers[0]?.slug ?? "",
  );

  const selectedService =
    services.find((s) => s.slug === serviceSlug) ?? services[0];
  const selectedBarber =
    barbers.find((b) => b.slug === barberSlug) ?? barbers[0];
  const pricing = getPriceInfo(selectedBarber, selectedService);

  const [scheduleDays, setScheduleDays] = useState<DayAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const [selectedDateISO, setSelectedDateISO] = useState<string>(initialDate ?? "");
  const [selectedTime, setSelectedTime] = useState<string>(initialTime ?? "");

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("+998 ");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [createdBooking, setCreatedBooking] = useState<{
    token: string;
    telegramDeepLink: string;
  } | null>(null);

  const activeBarberSlug = selectedBarber.slug;
  const activeServiceSlug = selectedService.slug;

  useEffect(() => {
    let cancelled = false;
    const loadSlots = async () => {
      setLoadingSlots(true);
      setSlotsError(null);
      try {
        const res = await fetch(
          `/api/slots?barberSlug=${encodeURIComponent(activeBarberSlug)}&serviceSlug=${encodeURIComponent(activeServiceSlug)}&days=10`,
          { cache: "no-store" },
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setSlotsError(data.error || "Не удалось загрузить свободные слоты");
          setScheduleDays([]);
          return;
        }
        const days: DayAvailability[] = data.days ?? [];
        setScheduleDays(days);
        setSelectedDateISO((prev) => {
          if (prev && days.some((d) => d.dateISO === prev)) return prev;
          const firstOpen =
            days.find((d) => !d.isDayOff && d.slots.some((s) => s.available)) ??
            days[0];
          return firstOpen?.dateISO ?? "";
        });
      } catch {
        if (!cancelled) {
          setSlotsError("Ошибка сети при загрузке расписания");
        }
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [activeBarberSlug, activeServiceSlug]);

  const activeDay =
    scheduleDays.find((d) => d.dateISO === selectedDateISO) ??
    scheduleDays.find((d) => !d.isDayOff && d.slots.some((s) => s.available)) ??
    scheduleDays[0];

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedDigits = clientPhone.replace(/\D/g, "");
    if (clientName.trim().length < 2) {
      setError("Укажите ваше имя (минимум 2 символа).");
      return;
    }
    if (cleanedDigits.length < 12 && cleanedDigits.length !== 9) {
      setError("Введите корректный номер телефона (+998 XX XXX-XX-XX).");
      return;
    }
    if (!activeDay || !selectedTime) {
      setError("Выберите свободное время на шаге 3.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barberSlug: selectedBarber.slug,
          serviceSlug: selectedService.slug,
          dateISO: activeDay.dateISO,
          time: selectedTime,
          clientName: clientName.trim(),
          clientPhone,
          comment: comment.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (res.status === 409) {
        if (Array.isArray(data.freshSlots) && activeDay) {
          setScheduleDays((prev) =>
            prev.map((d) =>
              d.dateISO === activeDay.dateISO
                ? { ...d, slots: data.freshSlots }
                : d,
            ),
          );
        }
        setSelectedTime("");
        setSlotsError(
          data.error ||
            "Этот слот только что заняли. Список свободного времени обновлён.",
        );
        setStep(3);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Не удалось оформить запись. Попробуйте ещё раз.");
        return;
      }

      setCreatedBooking({
        token: data.booking.token,
        telegramDeepLink: data.booking.telegramDeepLink,
      });
      setStep(5);
    } catch {
      setError("Ошибка сети при отправке записи. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setCreatedBooking(null);
    setSelectedTime("");
    setClientName("");
    setClientPhone("+998 ");
    setComment("");
    setError(null);
    setSlotsError(null);
    setStep(1);
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-5 border border-white/12 bg-[#0B0A09]">
        {STEPS.map((s) => {
          const active = s.num === step;
          const completed = s.num < step;
          return (
            <button
              key={s.num}
              type="button"
              disabled={s.num > step && step < 5}
              onClick={() => {
                if (s.num < 5 && step < 5) setStep(s.num);
              }}
              className={cn(
                "flex flex-col items-start gap-1 border-r border-white/10 px-3 py-3.5 text-left transition-colors last:border-r-0 sm:px-5",
                active && "bg-[#C9A46B]/14",
                completed && "hover:bg-white/[0.03]",
                !active && !completed && "opacity-45",
              )}
            >
              <span
                className={cn(
                  "font-mono text-[10px] tracking-[0.18em] uppercase",
                  active || completed ? "text-[#C9A46B]" : "text-[#8E867B]",
                )}
              >
                0{s.num}
              </span>
              <span className="hidden text-xs text-[#EDE6D6] sm:block">{s.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                    Выберите услугу
                  </h2>
                  <Scissors className="h-5 w-5 text-[#C9A46B]" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {services.map((srv) => {
                    const selected = srv.slug === serviceSlug;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setServiceSlug(srv.slug);
                          setSelectedTime("");
                        }}
                        className={cn(
                          "flex flex-col justify-between gap-4 border p-5 text-left transition-all",
                          selected
                            ? "border-[#C9A46B] bg-[#C9A46B]/10"
                            : "border-white/12 bg-[#0B0A09] hover:border-white/30",
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                            <span>{srv.categoryLabel}</span>
                            <span>{formatDuration(srv.durationMinutes)}</span>
                          </div>
                          <p className="font-serif text-2xl font-light text-[#EDE6D6]">
                            {srv.name}
                          </p>
                          <p className="text-xs leading-relaxed text-[#8E867B]">
                            {srv.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-white/10 pt-3">
                          <span className="font-mono text-sm text-[#C9A46B]">
                            {formatPrice(srv.priceRub)}
                          </span>
                          {selected ? (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#EDE6D6]">
                              <Check className="h-3.5 w-3.5 text-[#C9A46B]" /> Выбрано
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 bg-[#C9A46B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
                  >
                    Далее: выбор мастера
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : null}

            {step === 2 ? (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                    Выберите мастера
                  </h2>
                  <User className="h-5 w-5 text-[#C9A46B]" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {barbers.map((barber) => {
                    const selected = barber.slug === barberSlug;
                    const priceInfo = getPriceInfo(barber, selectedService);
                    return (
                      <button
                        key={barber.id}
                        type="button"
                        onClick={() => {
                          setBarberSlug(barber.slug);
                          setSelectedTime("");
                        }}
                        className={cn(
                          "flex gap-4 border p-4 text-left transition-all",
                          selected
                            ? "border-[#C9A46B] bg-[#C9A46B]/10"
                            : "border-white/12 bg-[#0B0A09] hover:border-white/30",
                        )}
                      >
                        <img
                          src={barber.photoUrl}
                          alt={barber.name}
                          className="h-24 w-20 shrink-0 border border-white/10 object-cover object-top"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#C9A46B]">
                              Кресло {barber.chairNumber} · {barber.grade}
                            </p>
                            <p className="mt-0.5 font-serif text-2xl font-light text-[#EDE6D6]">
                              {barber.name}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-[#8E867B]">
                              <Star className="h-3 w-3 fill-[#C9A46B] text-[#C9A46B]" />
                              {barber.rating.toFixed(2)} · {barber.experienceYears} лет стажа
                            </p>
                          </div>
                          <div className="flex items-center justify-between border-t border-white/10 pt-2">
                            <span className="font-mono text-xs text-[#EDE6D6]">
                              {formatPrice(priceInfo.priceRub)}
                            </span>
                            {selected ? (
                              <Check className="h-4 w-4 text-[#C9A46B]" />
                            ) : null}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-xs tracking-[0.16em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                  >
                    <ArrowLeft className="h-4 w-4" /> Назад
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 bg-[#C9A46B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
                  >
                    Далее: дата и время
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : null}

            {step === 3 ? (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                    Дата и свободное время
                  </h2>
                  <CalendarDays className="h-5 w-5 text-[#C9A46B]" />
                </div>

                {slotsError ? (
                  <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-3 text-xs text-[#EDE6D6]">
                    {slotsError}
                  </p>
                ) : null}

                {loadingSlots ? (
                  <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" />
                    Загружаем свободные слоты из базы...
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {scheduleDays.map((day) => {
                        const active = day.dateISO === activeDay?.dateISO;
                        const freeCount = day.slots.filter((s) => s.available).length;
                        return (
                          <button
                            key={day.dateISO}
                            type="button"
                            disabled={day.isDayOff || freeCount === 0}
                            onClick={() => {
                              setSelectedDateISO(day.dateISO);
                              setSelectedTime("");
                              setSlotsError(null);
                            }}
                            className={cn(
                              "flex min-w-[78px] shrink-0 flex-col items-center border px-3 py-3 transition-colors",
                              active
                                ? "border-[#C9A46B] bg-[#C9A46B] text-[#050505]"
                                : day.isDayOff || freeCount === 0
                                  ? "cursor-not-allowed border-white/5 bg-white/[0.01] text-[#8E867B]/40"
                                  : "border-white/12 bg-[#0B0A09] text-[#EDE6D6] hover:border-[#C9A46B]/60",
                            )}
                          >
                            <span className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-75">
                              {day.weekdayShort}
                            </span>
                            <span className="mt-1 font-serif text-2xl font-light">
                              {day.dayNumber}
                            </span>
                            <span className="font-mono text-[9px] uppercase opacity-75">
                              {day.isDayOff ? "Вых." : day.monthShort}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="border border-white/12 bg-[#0B0A09] p-5 sm:p-6">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                        <span>
                          {activeDay ? `${activeDay.dayNumber} ${activeDay.monthShort}` : ""} ·{" "}
                          {selectedBarber.name}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#C9A46B]">
                          <Clock className="h-3.5 w-3.5" />
                          Реальное время · btree_gist
                        </span>
                      </div>

                      {!activeDay || activeDay.isDayOff ? (
                        <p className="py-8 text-center text-sm text-[#8E867B]">
                          У мастера выходной. Выберите другую дату.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                          {activeDay.slots.map((slot) => {
                            const selected = selectedTime === slot.time;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => setSelectedTime(slot.time)}
                                className={cn(
                                  "border py-3 font-mono text-xs transition-colors",
                                  selected
                                    ? "border-[#C9A46B] bg-[#C9A46B] font-semibold text-[#050505]"
                                    : slot.available
                                      ? "border-white/12 bg-black/40 text-[#EDE6D6] hover:border-[#C9A46B]"
                                      : "cursor-not-allowed border-white/5 text-[#8E867B]/30 line-through",
                                )}
                              >
                                {slot.time}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-xs tracking-[0.16em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                  >
                    <ArrowLeft className="h-4 w-4" /> Назад
                  </button>
                  <button
                    type="button"
                    disabled={!selectedTime}
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 bg-[#C9A46B] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Далее: ваши данные
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : null}

            {step === 4 ? (
              <motion.form
                key="step-4"
                onSubmit={handleConfirm}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="space-y-6 border border-white/12 bg-[#0B0A09] p-6 sm:p-8"
              >
                <h2 className="font-serif text-3xl font-light text-[#EDE6D6]">
                  Контактные данные
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                      Имя *
                    </span>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Например, Денис"
                      required
                      className="w-full border border-white/15 bg-black/55 px-4 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                      Телефон *
                    </span>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+998 90 123-45-67"
                      required
                      className="w-full border border-white/15 bg-black/55 px-4 py-3 font-mono text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
                    />
                  </label>
                </div>

                <label className="block space-y-2">
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                    Пожелания для мастера (необязательно)
                  </span>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Например: предпочитаю тишину, оставить длину на макушке"
                    className="w-full border border-white/15 bg-black/55 px-4 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
                  />
                </label>

                {error ? (
                  <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-2.5 text-xs text-[#EDE6D6]">
                    {error}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-xs tracking-[0.16em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                  >
                    <ArrowLeft className="h-4 w-4" /> Назад
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-[#C9A46B] px-8 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] hover:bg-[#EDE6D6] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Бронируем...
                      </>
                    ) : (
                      <>
                        Подтвердить запись <Check className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            ) : null}

            {step === 5 && createdBooking ? (
              <motion.div
                key="step-5"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reticle-frame relative space-y-6 border border-[#C9A46B]/45 bg-[#0B0A09] p-7 sm:p-10"
              >
                <span className="reticle-corner reticle-tl" />
                <span className="reticle-corner reticle-tr" />
                <span className="reticle-corner reticle-bl" />
                <span className="reticle-corner reticle-br" />

                <div className="inline-flex items-center gap-2 border border-[#C9A46B]/40 bg-[#C9A46B]/10 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B]">
                  <Check className="h-3.5 w-3.5" /> Запись сохранена в базе данных
                </div>

                <div className="space-y-2">
                  <h2 className="font-serif text-4xl font-light text-[#EDE6D6]">
                    Ждём вас, <span className="italic text-[#C9A46B]">{clientName}</span>.
                  </h2>
                  <p className="text-sm text-[#EDE6D6]/75">
                    {selectedService.name} у мастера {selectedBarber.name} —{" "}
                    <strong className="font-mono font-normal text-[#EDE6D6]">
                      {activeDay ? `${activeDay.dayNumber} ${activeDay.monthShort}` : ""},{" "}
                      {selectedTime}
                    </strong>
                    . Номер брони:{" "}
                    <span className="font-mono text-[#C9A46B]">{createdBooking.token}</span>.
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/10 pt-6">
                  <p className="text-xs leading-relaxed text-[#8E867B]">
                    Подключите Telegram-бота: он отправит мгновенное подтверждение,
                    напомнит за 24 часа (с кнопками «Подтвердить / Перенести / Отменить»)
                    и за 1 час до визита.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={createdBooking.telegramDeepLink || SHOP_INFO.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-[#C9A46B] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
                    >
                      <Send className="h-4 w-4" />
                      Получать напоминания в Telegram
                    </a>
                    <button
                      type="button"
                      onClick={resetWizard}
                      className="border border-white/15 px-5 py-3.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                    >
                      Новая запись
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="border border-white/12 bg-[#0B0A09] p-6 space-y-5">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              ■ Сводка визита
            </p>

            <div className="flex items-center gap-4 border-b border-white/10 pb-5">
              <img
                src={selectedBarber.photoUrl}
                alt={selectedBarber.name}
                className="h-16 w-14 border border-white/10 object-cover object-top"
              />
              <div>
                <p className="font-serif text-2xl font-light text-[#EDE6D6]">
                  {selectedBarber.name}
                </p>
                <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#8E867B]">
                  Кресло {selectedBarber.chairNumber} · {selectedBarber.grade}
                </p>
              </div>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E867B]">Услуга</dt>
                <dd className="text-right text-[#EDE6D6]">{selectedService.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E867B]">Длительность</dt>
                <dd className="font-mono text-[#EDE6D6]">
                  {formatDuration(pricing.durationMinutes)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E867B]">Дата</dt>
                <dd className="font-mono text-[#EDE6D6]">
                  {activeDay ? `${activeDay.dayNumber} ${activeDay.monthShort}` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#8E867B]">Время</dt>
                <dd className="font-mono text-[#C9A46B]">
                  {selectedTime || "Не выбрано"}
                </dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
                Итого к оплате
              </span>
              <span className="font-mono text-2xl text-[#EDE6D6]">
                {formatPrice(pricing.priceRub)}
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-[#8E867B]">
              Оплата на месте после визита. Защита от двойного бронирования работает
              на уровне PostgreSQL (`btree_gist`).
            </p>

            <Link
              href={`/barbers/${selectedBarber.slug}`}
              className="block border border-white/12 py-2.5 text-center font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]/80 transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              Смотреть портфолио мастера →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
