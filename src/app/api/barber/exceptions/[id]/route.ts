import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.scheduleException.findFirst({
    where: { id, barberId },
  });

  if (!existing) {
    return NextResponse.json({ error: "Исключение не найдено" }, { status: 404 });
  }
  if (existing.createdByRole !== Role.BARBER) {
    return NextResponse.json(
      { error: "Исключения администратора можно удалить только через администратора" },
      { status: 403 },
    );
  }

  await prisma.scheduleException.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
