import { NextRequest, NextResponse } from "next/server";
import { BookingSource } from "@prisma/client";
import { verifyTelegramRequest } from "@/lib/telegram-auth";
import {
  BookingConflictError,
  BookingNotFoundError,
  BookingValidationError,
  createBooking,
} from "@/lib/booking-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = verifyTelegramRequest(req);
  if (auth.errorResponse) return auth.errorResponse;

  const client = await prisma.client.findUnique({
    where: { telegramUserId: auth.user.telegramUserId },
    select: { id: true },
  });
  if (!client) return NextResponse.json({ bookings: [] });

  const bookings = await prisma.booking.findMany({
    where: { clientId: client.id },
    include: {
      barber: { select: { id: true, slug: true, name: true, grade: true, photoUrl: true } },
      service: { select: { id: true, slug: true, name: true } },
    },
    orderBy: { startsAt: "desc" },
    take: 30,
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
      barber: b.barber,
      service: b.service,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = verifyTelegramRequest(req);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const booking = await createBooking({
      ...body,
      source: BookingSource.MINI_APP,
      telegramUserId: auth.user.telegramUserId,
      telegramChatId: auth.user.telegramUserId,
      telegramUsername: auth.user.username ?? undefined,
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
    console.error("POST /api/tg/bookings error:", err);
    return NextResponse.json({ error: "Не удалось создать запись" }, { status: 500 });
  }
}
