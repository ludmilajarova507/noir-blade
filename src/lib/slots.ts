import {
  formatDayMeta,
  getShopTodayISO,
  minutesToTime,
  moscowDateTimeToUtc,
  timeToMinutes,
} from "./time";
import type { DayAvailability, SlotOption } from "./types";

export interface ScheduleRule {
  isWorkingDay: boolean;
  startTime: string;
  endTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
}

export type ScheduleExceptionKind =
  | "DAY_OFF"
  | "VACATION"
  | "SICK_LEAVE"
  | "CUSTOM_HOURS"
  | "EXTRA_BREAK";

export interface ExceptionRule {
  type: ScheduleExceptionKind;
  startTime: string | null;
  endTime: string | null;
  status: "APPROVED" | "PENDING" | "REJECTED";
}

export interface BusyInterval {
  startsAt: Date;
  endsAt: Date;
}

export interface ComputeDaySlotsInput {
  dateISO: string;
  durationMinutes: number;
  stepMinutes?: number;
  schedule: ScheduleRule | null;
  exceptions: ExceptionRule[];
  activeBookings: BusyInterval[];
  now?: Date;
  minLeadMinutes?: number;
}

const FULL_DAY_OFF_TYPES = new Set<ScheduleExceptionKind>([
  "DAY_OFF",
  "VACATION",
  "SICK_LEAVE",
]);

export function computeSlotsForDay({
  dateISO,
  durationMinutes,
  stepMinutes = 30,
  schedule,
  exceptions,
  activeBookings,
  now = new Date(),
  minLeadMinutes = 30,
}: ComputeDaySlotsInput): DayAvailability {
  const todayISO = getShopTodayISO(now);
  const meta = formatDayMeta(dateISO, todayISO);
  const approved = exceptions.filter((e) => e.status === "APPROVED");

  // 1. Полные выходные исключения (выходной, отпуск, больничный)
  if (approved.some((e) => FULL_DAY_OFF_TYPES.has(e.type))) {
    return {
      dateISO,
      ...meta,
      isDayOff: true,
      slots: [],
    };
  }

  // 2. Разовое изменение часов (CUSTOM_HOURS) переопределяет даже регулярный выходной
  const customHours = approved.find(
    (e) => e.type === "CUSTOM_HOURS" && e.startTime && e.endTime,
  );

  let workStartMin: number;
  let workEndMin: number;

  if (customHours && customHours.startTime && customHours.endTime) {
    workStartMin = timeToMinutes(customHours.startTime);
    workEndMin = timeToMinutes(customHours.endTime);
  } else if (schedule && schedule.isWorkingDay) {
    workStartMin = timeToMinutes(schedule.startTime);
    workEndMin = timeToMinutes(schedule.endTime);
  } else {
    return {
      dateISO,
      ...meta,
      isDayOff: true,
      slots: [],
    };
  }

  if (workEndMin <= workStartMin || durationMinutes <= 0) {
    return {
      dateISO,
      ...meta,
      isDayOff: true,
      slots: [],
    };
  }

  // 3. Обед + разовые перерывы (EXTRA_BREAK)
  const blockedMinuteRanges: Array<{ start: number; end: number }> = [];
  if (schedule?.lunchStart && schedule?.lunchEnd) {
    const ls = timeToMinutes(schedule.lunchStart);
    const le = timeToMinutes(schedule.lunchEnd);
    if (le > ls) blockedMinuteRanges.push({ start: ls, end: le });
  }

  for (const exc of approved) {
    if (exc.type === "EXTRA_BREAK" && exc.startTime && exc.endTime) {
      const bs = timeToMinutes(exc.startTime);
      const be = timeToMinutes(exc.endTime);
      if (be > bs) blockedMinuteRanges.push({ start: bs, end: be });
    }
  }

  // 4. Генерация слотов
  const slots: SlotOption[] = [];
  const earliestAllowedMs = now.getTime() + minLeadMinutes * 60_000;

  for (let m = workStartMin; m + durationMinutes <= workEndMin; m += stepMinutes) {
    const overlapsBreak = blockedMinuteRanges.some(
      (b) => m < b.end && m + durationMinutes > b.start,
    );
    if (overlapsBreak) continue;

    const time = minutesToTime(m);
    const slotStartUtc = moscowDateTimeToUtc(dateISO, time);
    const slotEndUtc = new Date(slotStartUtc.getTime() + durationMinutes * 60_000);

    const isPast = slotStartUtc.getTime() < earliestAllowedMs;
    const overlapsBooking = activeBookings.some(
      (b) => slotStartUtc < b.endsAt && slotEndUtc > b.startsAt,
    );

    slots.push({
      dateISO,
      time,
      available: !isPast && !overlapsBooking,
    });
  }

  return {
    dateISO,
    ...meta,
    isDayOff: false,
    slots,
  };
}
