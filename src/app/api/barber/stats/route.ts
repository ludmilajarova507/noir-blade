import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";
import { addDaysISO, getShopDayRangeUtc, getShopTodayISO } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const period = req.nextUrl.searchParams.get("period") || "month";
  const todayISO = getShopTodayISO();

  let startsAtFilter: { gte?: Date; lt?: Date } | undefined;
  if (period === "week") {
    startsAtFilter = {
      gte: getShopDayRangeUtc(addDaysISO(todayISO, -6)).startUtc,
      lt: getShopDayRangeUtc(addDaysISO(todayISO, 6)).endUtc,
    };
  } else if (period === "month") {
    startsAtFilter = {
      gte: getShopDayRangeUtc(addDaysISO(todayISO, -29)).startUtc,
      lt: getShopDayRangeUtc(addDaysISO(todayISO, 14)).endUtc,
    };
  }

  const [barber, bookings, lifetimeGroups, reviews] = await Promise.all([
    prisma.barber.findUnique({
      where: { id: barberId },
      select: { ratingCache: true, reviewsCountCache: true },
    }),
    prisma.booking.findMany({
      where: {
        barberId,
        ...(startsAtFilter ? { startsAt: startsAtFilter } : {}),
      },
      select: { status: true, priceRub: true },
    }),
    prisma.booking.groupBy({
      by: ["clientId"],
      where: {
        barberId,
        status: {
          in: [
            BookingStatus.COMPLETED,
            BookingStatus.CONFIRMED,
            BookingStatus.PENDING,
          ],
        },
      },
      _count: { id: true },
    }),
    prisma.review.findMany({
      where: { barberId, isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  let completedCount = 0;
  let upcomingCount = 0;
  let cancelledCount = 0;
  let noShowCount = 0;
  let actualRevenue = 0;
  let projectedRevenue = 0;

  for (const b of bookings) {
    if (b.status === BookingStatus.COMPLETED) {
      completedCount += 1;
      actualRevenue += b.priceRub;
    } else if (
      b.status === BookingStatus.CONFIRMED ||
      b.status === BookingStatus.PENDING
    ) {
      upcomingCount += 1;
      projectedRevenue += b.priceRub;
    } else if (b.status === BookingStatus.CANCELLED) {
      cancelledCount += 1;
    } else if (b.status === BookingStatus.NO_SHOW) {
      noShowCount += 1;
    }
  }

  const totalClients = lifetimeGroups.length;
  const returningClients = lifetimeGroups.filter((g) => g._count.id >= 2).length;
  const retentionRatePct =
    totalClients > 0 ? Math.round((returningClients / totalClients) * 1000) / 10 : 0;

  return NextResponse.json({
    period,
    summary: {
      totalBookings: bookings.length,
      completedCount,
      upcomingCount,
      cancelledCount,
      noShowCount,
      actualRevenue,
      projectedRevenue,
      rating: barber?.ratingCache ?? 5.0,
      reviewsCount: barber?.reviewsCountCache ?? reviews.length,
      totalClients,
      returningClients,
      retentionRatePct,
    },
    reviews: reviews.map((r) => ({
      id: r.id,
      clientName: r.clientName,
      serviceName: r.serviceName,
      rating: r.rating,
      comment: r.comment,
      adminReply: r.adminReply,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
