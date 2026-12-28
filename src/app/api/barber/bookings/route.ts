import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";
import { addDaysISO, getShopDayRangeUtc, getShopTodayISO } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const range = sp.get("range") || "week";
  const statusParam = sp.get("status") as BookingStatus | null;
  const todayISO = getShopTodayISO();

  let startsAtFilter: { gte?: Date; lt?: Date } | undefined;
  if (range === "today") {
    const r = getShopDayRangeUtc(todayISO);
    startsAtFilter = { gte: r.startUtc, lt: r.endUtc };
  } else if (range === "week") {
    startsAtFilter = {
      gte: getShopDayRangeUtc(addDaysISO(todayISO, -1)).startUtc,
      lt: getShopDayRangeUtc(addDaysISO(todayISO, 6)).endUtc,
    };
  } else if (range === "month") {
    startsAtFilter = {
      gte: getShopDayRangeUtc(addDaysISO(todayISO, -7)).startUtc,
      lt: getShopDayRangeUtc(addDaysISO(todayISO, 30)).endUtc,
    };
  }

  const bookings = await prisma.booking.findMany({
    where: {
      barberId,
      ...(startsAtFilter ? { startsAt: startsAtFilter } : {}),
      ...(statusParam && Object.values(BookingStatus).includes(statusParam)
        ? { status: statusParam }
        : {}),
    },
    include: {
      client: {
        select: {
          id: true,
          name: true,
          phone: true,
          telegramUsername: true,
          notes: {
            where: { barberId },
            select: { note: true, updatedAt: true },
          },
        },
      },
      service: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { startsAt: "asc" },
  });

  return NextResponse.json({
    bookings: bookings.map((b) => ({
      id: b.id,
      token: b.token,
      startsAt: b.startsAt.toISOString(),
      endsAt: b.endsAt.toISOString(),
      priceRub: b.priceRub,
      durationMinutes: b.durationMinutes,
      status: b.status,
      source: b.source,
      comment: b.comment,
      service: b.service,
      client: {
        id: b.client.id,
        name: b.client.name,
        phone: b.client.phone,
        telegramUsername: b.client.telegramUsername,
        myNote: b.client.notes[0]?.note ?? "",
      },
    })),
  });
}
