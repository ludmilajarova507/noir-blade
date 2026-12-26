import "server-only";
import { BookingStatus, ExceptionStatus, ScheduleExceptionType } from "@prisma/client";
import { prisma } from "./prisma";
import {
  addDaysISO,
  dateISOToUtcDateOnly,
  getDayOfWeekFromISO,
  getShopDayRangeUtc,
  getShopTodayISO,
  SHOP_TIMEZONE,
  timeToMinutes,
  utcDateOnlyToISO,
} from "./time";

export interface AnalyticsResult {
  fromISO: string;
  toISO: string;
  barberId: string | null;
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

const HEATMAP_DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const HEATMAP_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
const FULL_DAY_OFF = new Set<ScheduleExceptionType>([
  ScheduleExceptionType.DAY_OFF,
  ScheduleExceptionType.VACATION,
  ScheduleExceptionType.SICK_LEAVE,
]);

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function getShopHour(date: Date): number {
  const str = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOP_TIMEZONE,
    hour: "2-digit",
    hour12: false,
  }).format(date);
  return Number(str);
}

function getMondayBasedWeekday(dateISO: string): number {
  const jsDow = getDayOfWeekFromISO(dateISO); // 0=Sun..6=Sat
  return (jsDow + 6) % 7; // 0=Mon..6=Sun
}

function enumerateDays(fromISO: string, toISO: string): string[] {
  const days: string[] = [];
  let cursor = fromISO;
  let guard = 0;
  while (cursor <= toISO && guard < 400) {
    days.push(cursor);
    cursor = addDaysISO(cursor, 1);
    guard += 1;
  }
  return days;
}

export async function computeAdminAnalytics(params: {
  fromISO: string;
  toISO: string;
  barberId?: string | null;
}): Promise<AnalyticsResult> {
  const { fromISO, toISO, barberId = null } = params;
  const startUtc = getShopDayRangeUtc(fromISO).startUtc;
  const endUtc = getShopDayRangeUtc(toISO).endUtc;
  const startDateOnly = dateISOToUtcDateOnly(fromISO);
  const endDateOnly = dateISOToUtcDateOnly(toISO);

  const [barbers, bookings, lifetimeGroups] = await Promise.all([
    prisma.barber.findMany({
      where: {
        isActive: true,
        ...(barberId ? { id: barberId } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        workingSchedules: true,
        scheduleExceptions: {
          where: {
            status: ExceptionStatus.APPROVED,
            startsDate: { lte: endDateOnly },
            endsDate: { gte: startDateOnly },
          },
        },
      },
    }),
    prisma.booking.findMany({
      where: {
        startsAt: { gte: startUtc, lt: endUtc },
        ...(barberId ? { barberId } : {}),
      },
      include: {
        service: { select: { id: true, name: true } },
      },
    }),
    prisma.booking.groupBy({
      by: ["clientId"],
      where: {
        status: {
          in: [
            BookingStatus.COMPLETED,
            BookingStatus.CONFIRMED,
            BookingStatus.PENDING,
          ],
        },
        ...(barberId ? { barberId } : {}),
      },
      _count: { id: true },
    }),
  ]);

  let completedCount = 0;
  let confirmedCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;
  let noShowCount = 0;
  let actualRevenue = 0;
  let projectedRevenue = 0;

  const serviceAgg = new Map<
    string,
    { serviceId: string; name: string; count: number; completedCount: number; revenue: number }
  >();
  const barberAgg = new Map<
    string,
    { bookingsCount: number; actualRevenue: number; projectedRevenue: number; bookedMinutes: number }
  >();
  const cells: number[][] = HEATMAP_DAYS.map(() => HEATMAP_HOURS.map(() => 0));
  let maxCount = 0;

  for (const bk of bookings) {
    if (bk.status === BookingStatus.COMPLETED) {
      completedCount += 1;
      actualRevenue += bk.priceRub;
    } else if (bk.status === BookingStatus.CONFIRMED) {
      confirmedCount += 1;
      projectedRevenue += bk.priceRub;
    } else if (bk.status === BookingStatus.PENDING) {
      pendingCount += 1;
      projectedRevenue += bk.priceRub;
    } else if (bk.status === BookingStatus.CANCELLED) {
      cancelledCount += 1;
    } else if (bk.status === BookingStatus.NO_SHOW) {
      noShowCount += 1;
    }

    const activeOrDone =
      bk.status === BookingStatus.COMPLETED ||
      bk.status === BookingStatus.CONFIRMED ||
      bk.status === BookingStatus.PENDING;

    if (activeOrDone) {
      // Top services
      const sEntry = serviceAgg.get(bk.serviceId) ?? {
        serviceId: bk.serviceId,
        name: bk.service.name,
        count: 0,
        completedCount: 0,
        revenue: 0,
      };
      sEntry.count += 1;
      if (bk.status === BookingStatus.COMPLETED) sEntry.completedCount += 1;
      sEntry.revenue += bk.priceRub;
      serviceAgg.set(bk.serviceId, sEntry);

      // Barber utilization agg
      const bEntry = barberAgg.get(bk.barberId) ?? {
        bookingsCount: 0,
        actualRevenue: 0,
        projectedRevenue: 0,
        bookedMinutes: 0,
      };
      bEntry.bookingsCount += 1;
      bEntry.bookedMinutes += bk.durationMinutes;
      if (bk.status === BookingStatus.COMPLETED) bEntry.actualRevenue += bk.priceRub;
      else bEntry.projectedRevenue += bk.priceRub;
      barberAgg.set(bk.barberId, bEntry);

      // Heatmap cell
      const dateISO = getShopTodayISO(bk.startsAt);
      const dayIdx = getMondayBasedWeekday(dateISO);
      const hour = getShopHour(bk.startsAt);
      const hourIdx = HEATMAP_HOURS.indexOf(hour);
      if (dayIdx >= 0 && dayIdx < 7 && hourIdx >= 0) {
        cells[dayIdx][hourIdx] += 1;
        if (cells[dayIdx][hourIdx] > maxCount) {
          maxCount = cells[dayIdx][hourIdx];
        }
      }
    }
  }

  const totalBookings = bookings.length;
  const totalUniqueClients = lifetimeGroups.length;
  const returningClientsCount = lifetimeGroups.filter((g) => g._count.id >= 2).length;

  const periodDays = enumerateDays(fromISO, toISO);

  const barberUtilization = barbers.map((barber) => {
    const scheduleByDow = new Map(barber.workingSchedules.map((s) => [s.dayOfWeek, s]));
    let availableMinutes = 0;

    for (const dayISO of periodDays) {
      const dayExceptions = barber.scheduleExceptions.filter((exc) => {
        const s = utcDateOnlyToISO(exc.startsDate);
        const e = utcDateOnlyToISO(exc.endsDate);
        return dayISO >= s && dayISO <= e;
      });
      if (dayExceptions.some((exc) => FULL_DAY_OFF.has(exc.type))) {
        continue;
      }

      const customHours = dayExceptions.find(
        (exc) => exc.type === ScheduleExceptionType.CUSTOM_HOURS && exc.startTime && exc.endTime,
      );
      const regular = scheduleByDow.get(getDayOfWeekFromISO(dayISO));

      let startMin = 0;
      let endMin = 0;
      if (customHours?.startTime && customHours?.endTime) {
        startMin = timeToMinutes(customHours.startTime);
        endMin = timeToMinutes(customHours.endTime);
      } else if (regular && regular.isWorkingDay) {
        startMin = timeToMinutes(regular.startTime);
        endMin = timeToMinutes(regular.endTime);
      } else {
        continue;
      }

      let dayMinutes = Math.max(0, endMin - startMin);
      if (regular?.lunchStart && regular?.lunchEnd) {
        const ls = Math.max(startMin, timeToMinutes(regular.lunchStart));
        const le = Math.min(endMin, timeToMinutes(regular.lunchEnd));
        if (le > ls) dayMinutes -= le - ls;
      }
      for (const exc of dayExceptions) {
        if (exc.type === ScheduleExceptionType.EXTRA_BREAK && exc.startTime && exc.endTime) {
          const bs = Math.max(startMin, timeToMinutes(exc.startTime));
          const be = Math.min(endMin, timeToMinutes(exc.endTime));
          if (be > bs) dayMinutes -= be - bs;
        }
      }
      availableMinutes += Math.max(0, dayMinutes);
    }

    const agg = barberAgg.get(barber.id) ?? {
      bookingsCount: 0,
      actualRevenue: 0,
      projectedRevenue: 0,
      bookedMinutes: 0,
    };

    return {
      barberId: barber.id,
      name: barber.name,
      grade: barber.grade,
      bookingsCount: agg.bookingsCount,
      actualRevenue: agg.actualRevenue,
      projectedRevenue: agg.projectedRevenue,
      bookedMinutes: agg.bookedMinutes,
      availableMinutes,
      utilizationPct:
        availableMinutes > 0
          ? round1(Math.min(100, (agg.bookedMinutes / availableMinutes) * 100))
          : 0,
    };
  });

  const topServices = Array.from(serviceAgg.values()).sort(
    (a, b) => b.count - a.count || b.revenue - a.revenue,
  );

  return {
    fromISO,
    toISO,
    barberId,
    summary: {
      totalBookings,
      completedCount,
      confirmedCount,
      pendingCount,
      cancelledCount,
      noShowCount,
      actualRevenue,
      projectedRevenue,
      cancelledRatePct: totalBookings > 0 ? round1((cancelledCount / totalBookings) * 100) : 0,
      noShowRatePct: totalBookings > 0 ? round1((noShowCount / totalBookings) * 100) : 0,
      totalUniqueClients,
      returningClientsCount,
      retentionRatePct:
        totalUniqueClients > 0
          ? round1((returningClientsCount / totalUniqueClients) * 100)
          : 0,
    },
    topServices,
    barberUtilization,
    heatmap: {
      days: HEATMAP_DAYS,
      hours: HEATMAP_HOURS,
      cells,
      maxCount,
    },
  };
}
