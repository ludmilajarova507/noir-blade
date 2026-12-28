import { NextResponse } from "next/server";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const [schedules, exceptions] = await Promise.all([
    prisma.workingSchedule.findMany({
      where: { barberId },
      orderBy: { dayOfWeek: "asc" },
    }),
    prisma.scheduleException.findMany({
      where: { barberId },
      orderBy: { startsDate: "desc" },
    }),
  ]);

  return NextResponse.json({ schedules, exceptions });
}
