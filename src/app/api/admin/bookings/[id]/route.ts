import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  BookingConflictError,
  BookingNotFoundError,
  rescheduleBooking,
} from "@/lib/booking-service";
import { prisma } from "@/lib/prisma";
import {
  sendBookingCancelledNotifications,
  sendReviewRequest,
} from "@/lib/telegram-notifications";

export const dynamic = "force-dynamic";

const patchBookingSchema = z.object({
  status: z.nativeEnum(BookingStatus).optional(),
  comment: z.string().trim().max(500).optional().nullable(),
  dateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  barberId: z.string().min(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте данные записи" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    if (d.dateISO && d.time) {
      const booking = await rescheduleBooking(id, {
        dateISO: d.dateISO,
        time: d.time,
        barberId: d.barberId,
      });
      return NextResponse.json({ booking });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.comment !== undefined ? { comment: d.comment || null } : {}),
      },
      include: {
        client: { select: { id: true, name: true, phone: true, telegramUsername: true } },
        barber: { select: { id: true, name: true, slug: true, grade: true } },
        service: { select: { id: true, name: true, slug: true } },
      },
    });

    if (d.status === BookingStatus.CANCELLED) {
      void sendBookingCancelledNotifications(booking.id).catch((e) =>
        console.error("TG cancel notify error:", e),
      );
    } else if (d.status === BookingStatus.COMPLETED) {
      void sendReviewRequest(booking.id).catch((e) =>
        console.error("TG review notify error:", e),
      );
    }

    return NextResponse.json({ booking });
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
    console.error("PATCH /api/admin/bookings/[id] error:", err);
    return NextResponse.json({ error: "Не удалось обновить запись" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const booking = await prisma.booking.update({
    where: { id },
    data: { status: BookingStatus.CANCELLED },
  });
  return NextResponse.json({ booking });
}
