import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const daySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  isWorkingDay: z.boolean(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  lunchStart: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  lunchEnd: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
});

const putSchema = z.object({
  barberId: z.string().min(1),
  days: z.array(daySchema).length(7),
});

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const barberId = req.nextUrl.searchParams.get("barberId");
  if (!barberId) {
    return NextResponse.json({ error: "Укажите barberId" }, { status: 400 });
  }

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

export async function PUT(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = putSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте расписание" },
        { status: 400 },
      );
    }

    const { barberId, days } = parsed.data;
    const schedules = await prisma.$transaction(
      days.map((d) =>
        prisma.workingSchedule.upsert({
          where: { barberId_dayOfWeek: { barberId, dayOfWeek: d.dayOfWeek } },
          update: {
            isWorkingDay: d.isWorkingDay,
            startTime: d.startTime,
            endTime: d.endTime,
            lunchStart: d.lunchStart || null,
            lunchEnd: d.lunchEnd || null,
          },
          create: {
            barberId,
            dayOfWeek: d.dayOfWeek,
            isWorkingDay: d.isWorkingDay,
            startTime: d.startTime,
            endTime: d.endTime,
            lunchStart: d.lunchStart || null,
            lunchEnd: d.lunchEnd || null,
          },
        }),
      ),
    );

    return NextResponse.json({ schedules });
  } catch (err) {
    console.error("PUT /api/admin/schedules error:", err);
    return NextResponse.json({ error: "Не удалось сохранить график" }, { status: 500 });
  }
}
