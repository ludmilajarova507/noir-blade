import "server-only";
import { BookingStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { computeSlotsForDay } from "./slots";
import {
  addDaysISO,
  dateISOToUtcDateOnly,
  getDayOfWeekFromISO,
  getMoscowDayRangeUtc,
  getShopTodayISO,
  utcDateOnlyToISO,
} from "./time";
import type { DayAvailability } from "./types";

export async function getBarberMultiDayAvailability(
  barberId: string,
  durationMinutes: number,
  daysCount = 10,
  startDateISO?: string,
): Promise<DayAvailability[]> {
  const now = new Date();
  const baseDateISO = startDateISO || getShopTodayISO(now);
  const endDateISO = addDaysISO(baseDateISO, daysCount - 1);

  const rangeStartUtc = getMoscowDayRangeUtc(baseDateISO).startUtc;
  const rangeEndUtc = getMoscowDayRangeUtc(endDateISO).endUtc;
  const startDateOnly = dateISOToUtcDateOnly(baseDateISO);
  const endDateOnly = dateISOToUtcDateOnly(endDateISO);

  const [schedules, exceptions, activeBookings] = await Promise.all([
    prisma.workingSchedule.findMany({
      where: { barberId },
    }),
    prisma.scheduleException.findMany({
      where: {
        barberId,
        startsDate: { lte: endDateOnly },
        endsDate: { gte: startDateOnly },
      },
    }),
    prisma.booking.findMany({
      where: {
        barberId,
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        startsAt: { lt: rangeEndUtc },
        endsAt: { gt: rangeStartUtc },
      },
      select: { startsAt: true, endsAt: true },
    }),
  ]);

  const scheduleByDow = new Map(schedules.map((s) => [s.dayOfWeek, s]));
  const result: DayAvailability[] = [];

  for (let offset = 0; offset < daysCount; offset += 1) {
    const dateISO = addDaysISO(baseDateISO, offset);
    const dow = getDayOfWeekFromISO(dateISO);
    const daySchedule = scheduleByDow.get(dow) ?? null;

    const dayExceptions = exceptions.filter((exc) => {
      const start = utcDateOnlyToISO(exc.startsDate);
      const end = utcDateOnlyToISO(exc.endsDate);
      return dateISO >= start && dateISO <= end;
    });

    const dayRange = getMoscowDayRangeUtc(dateISO);
    const dayBookings = activeBookings.filter(
      (b) => b.startsAt < dayRange.endUtc && b.endsAt > dayRange.startUtc,
    );

    result.push(
      computeSlotsForDay({
        dateISO,
        durationMinutes,
        schedule: daySchedule,
        exceptions: dayExceptions,
        activeBookings: dayBookings,
        now,
      }),
    );
  }

  return result;
}

export async function getBarberDayAvailability(
  barberId: string,
  dateISO: string,
  durationMinutes: number,
): Promise<DayAvailability> {
  const days = await getBarberMultiDayAvailability(
    barberId,
    durationMinutes,
    1,
    dateISO,
  );
  return days[0];
}

export function formatNearestSlotFromDays(days: DayAvailability[]): string {
  for (const day of days) {
    const first = day.slots.find((s) => s.available);
    if (!first) continue;
    if (day.weekdayShort === "Сег") return `Сегодня · ${first.time}`;
    if (day.weekdayShort === "Звт") return `Завтра · ${first.time}`;
    return `${day.dayNumber} ${day.monthShort} · ${first.time}`;
  }
  return "Нет окон";
}
