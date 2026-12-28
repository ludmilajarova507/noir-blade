import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { z } from "zod";
import { verifyTelegramRequest } from "@/lib/telegram-auth";
import {
  BookingConflictError,
  BookingNotFoundError,
  rescheduleBooking,
} from "@/lib/booking-service";
import { prisma } from "@/lib/prisma";
import { sendBookingCancelledNotifications } from "@/lib/telegram-notifications";

export const dynamic = "force-dynamic";

const reschedSchema = z.object({
  dateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  barberId: z.string().min(1).optional(),
});

async function findOwnBooking(bookingId: string, telegramUserId: string) {
  return prisma.booking.findFirst({
    where: {
      id: bookingId,
      client: { telegramUserId },
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = verifyTelegramRequest(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const own = await findOwnBooking(id, auth.user.telegramUserId);
  if (!own) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = reschedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Выберите дату и время" }, { status: 400 });
    }
    const updated = await rescheduleBooking(id, parsed.data);
    return NextResponse.json({ booking: updated });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        { error: err.message, code: "SLOT_CONFLICT", freshSlots: err.freshSlots },
        { status: 409 },
      );
    }
    if (err instanceof BookingNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("PATCH /api/tg/bookings/[id] error:", err);
    return NextResponse.json({ error: "Не удалось перенести запись" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = verifyTelegramRequest(req);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const own = await findOwnBooking(id, auth.user.telegramUserId);
  if (!own) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  const booking = await prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.CANCELLED },
  });
  void sendBookingCancelledNotifications(id).catch((e) =>
    console.error("TG miniapp cancel notify error:", e),
  );
  return NextResponse.json({ booking });
}
