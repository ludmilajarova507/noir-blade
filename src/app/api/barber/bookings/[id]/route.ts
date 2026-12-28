import { NextRequest, NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { z } from "zod";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const statusSchema = z.object({
  status: z.enum([BookingStatus.COMPLETED, BookingStatus.NO_SHOW]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Допустимы только статусы COMPLETED или NO_SHOW" },
      { status: 400 },
    );
  }

  const existing = await prisma.booking.findFirst({
    where: { id, barberId },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Запись не найдена или принадлежит другому мастеру" },
      { status: 404 },
    );
  }

  const booking = await prisma.booking.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ booking });
}
