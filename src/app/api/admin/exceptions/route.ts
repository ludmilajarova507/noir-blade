import { NextRequest, NextResponse } from "next/server";
import { ExceptionStatus, Role, ScheduleExceptionType } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { dateISOToUtcDateOnly } from "@/lib/time";

export const dynamic = "force-dynamic";

const createExceptionSchema = z.object({
  barberId: z.string().min(1),
  type: z.nativeEnum(ScheduleExceptionType),
  startsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endsDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional().or(z.literal("")),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional().or(z.literal("")),
  note: z.string().trim().max(300).optional(),
});

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = createExceptionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте поля исключения" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    if (d.endsDate < d.startsDate) {
      return NextResponse.json(
        { error: "Дата окончания не может быть раньше даты начала" },
        { status: 400 },
      );
    }

    const needsTime =
      d.type === ScheduleExceptionType.CUSTOM_HOURS ||
      d.type === ScheduleExceptionType.EXTRA_BREAK;

    if (needsTime && (!d.startTime || !d.endTime)) {
      return NextResponse.json(
        { error: "Для этого типа исключения укажите время начала и окончания" },
        { status: 400 },
      );
    }

    const exception = await prisma.scheduleException.create({
      data: {
        barberId: d.barberId,
        type: d.type,
        startsDate: dateISOToUtcDateOnly(d.startsDate),
        endsDate: dateISOToUtcDateOnly(d.endsDate),
        startTime: needsTime && d.startTime ? d.startTime : null,
        endTime: needsTime && d.endTime ? d.endTime : null,
        note: d.note || null,
        status: ExceptionStatus.APPROVED,
        createdByRole: Role.ADMIN,
      },
    });

    return NextResponse.json({ exception }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/exceptions error:", err);
    return NextResponse.json({ error: "Не удалось создать исключение" }, { status: 500 });
  }
}
