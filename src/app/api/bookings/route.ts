import { NextRequest, NextResponse } from "next/server";
import { BookingSource } from "@prisma/client";
import {
  BookingConflictError,
  BookingNotFoundError,
  BookingValidationError,
  createBooking,
} from "@/lib/booking-service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const booking = await createBooking({
      ...body,
      source: BookingSource.WEB,
      skipAvailabilityCheck: false,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json(
        {
          error: err.message,
          code: "SLOT_CONFLICT",
          freshSlots: err.freshSlots,
        },
        { status: 409 },
      );
    }
    if (err instanceof BookingValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof BookingNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("POST /api/bookings error:", err);
    return NextResponse.json(
      { error: "Внутренняя ошибка при создании записи" },
      { status: 500 },
    );
  }
}
