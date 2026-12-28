import { NextRequest, NextResponse } from "next/server";
import { ExceptionStatus, Role, ScheduleExceptionType } from "@prisma/client";
import { z } from "zod";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";
import { dateISOToUtcDateOnly } from "@/lib/time";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  type: z.nativeEnum(ScheduleExceptionType),
  startsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional().or(z.literal("")),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional().or(z.literal("")),
  note: z.string().trim().max(300).optional(),
});

export async function POST(req: NextRequest) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Проверьте поля исключения" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  if (d.endsDate < d.startsDate) {
    return NextResponse.json(
      { error: "Дата окончания раньше даты начала" },
      { status: 400 },
    );
  }

  const needsTime =
    d.type === ScheduleExceptionType.CUSTOM_HOURS ||
    d.type === ScheduleExceptionType.EXTRA_BREAK;

  if (needsTime && (!d.startTime || !d.endTime)) {
    return NextResponse.json(
      { error: "Укажите время начала и окончания" },
      { status: 400 },
    );
  }

  // Разовый перерыв/обед мастер ставит сразу, остальные запросы уходят на согласование админу
  const status =
    d.type === ScheduleExceptionType.EXTRA_BREAK
      ? ExceptionStatus.APPROVED
      : ExceptionStatus.PENDING;

  const exception = await prisma.scheduleException.create({
    data: {
      barberId,
      type: d.type,
      startsDate: dateISOToUtcDateOnly(d.startsDate),
      endsDate: dateISOToUtcDateOnly(d.endsDate),
      startTime: needsTime && d.startTime ? d.startTime : null,
      endTime: needsTime && d.endTime ? d.endTime : null,
      note: d.note || null,
      status,
      createdByRole: Role.BARBER,
    },
  });

  return NextResponse.json({ exception }, { status: 201 });
}
