import { NextRequest, NextResponse } from "next/server";
import { BookingSource, BookingStatus } from "@prisma/client";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  BookingConflictError,
  BookingNotFoundError,
  BookingValidationError,
  createBooking,
} from "@/lib/booking-service";
import { prisma } from "@/lib/prisma";
import { getShopDayRangeUtc } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const sp = req.nextUrl.searchParams;
  const barberId = sp.get("barberId") || undefined;
  const statusParam = sp.get("status") as BookingStatus | null;
  const from = sp.get("from");
  const to = sp.get("to");
  const search = sp.get("search")?.trim() || "";

  const bookings = await prisma.booking.findMany({
    where: {
      ...(barberId ? { barberId } : {}),
      ...(statusParam && Object.values(BookingStatus).includes(statusParam)
        ? { status: statusParam }
        : {}),
      ...(from && /^\d{4}-\d{2}-\d{2}$/.test(from)
        ? { startsAt: { gte: getShopDayRangeUtc(from).startUtc } }
        : {}),
      ...(to && /^\d{4}-\d{2}-\d{2}$/.test(to)
        ? {
            startsAt: {
              ...(from && /^\d{4}-\d{2}-\d{2}$/.test(from)
                ? { gte: getShopDayRangeUtc(from).startUtc }
                : {}),
              lt: getShopDayRangeUtc(to).endUtc,
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { client: { name: { contains: search, mode: "insensitive" } } },
              { client: { phone: { contains: search } } },
              { token: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      client: { select: { id: true, name: true, phone: true, telegramUsername: true } },
      barber: { select: { id: true, name: true, slug: true, grade: true } },
      service: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { startsAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const booking = await createBooking({
      ...body,
      source: BookingSource.ADMIN,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        { error: err.message, code: "SLOT_CONFLICT", freshSlots: err.freshSlots },
        { status: 409 },
      );
    }
    if (err instanceof BookingValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof BookingNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("POST /api/admin/bookings error:", err);
    return NextResponse.json({ error: "Не удалось создать запись" }, { status: 500 });
  }
}
