import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const noteSchema = z.object({
  note: z.string().max(2000),
});

async function ensureBarberKnowsClient(barberId: string, clientId: string) {
  const count = await prisma.booking.count({
    where: { barberId, clientId },
  });
  return count > 0;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const { id: clientId } = await context.params;
  const allowed = await ensureBarberKnowsClient(barberId, clientId);
  if (!allowed) {
    return NextResponse.json(
      { error: "Карточка клиента недоступна" },
      { status: 404 },
    );
  }

  const [client, visits, myNote] = await Promise.all([
    prisma.client.findUnique({
      where: { id: clientId },
      select: { id: true, name: true, phone: true, telegramUsername: true },
    }),
    prisma.booking.findMany({
      where: { clientId },
      orderBy: { startsAt: "desc" },
      include: {
        service: { select: { name: true } },
        barber: { select: { name: true } },
      },
      take: 30,
    }),
    prisma.clientBarberNote.findUnique({
      where: { clientId_barberId: { clientId, barberId } },
    }),
  ]);

  if (!client) {
    return NextResponse.json({ error: "Клиент не найден" }, { status: 404 });
  }

  return NextResponse.json({
    client,
    myNote: myNote?.note ?? "",
    updatedAt: myNote?.updatedAt?.toISOString() ?? null,
    visits: visits.map((v) => ({
      id: v.id,
      startsAt: v.startsAt.toISOString(),
      serviceName: v.service.name,
      barberName: v.barber.name,
      isMine: v.barberId === barberId,
      priceRub: v.priceRub,
      status: v.status,
      comment: v.comment,
    })),
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const { id: clientId } = await context.params;
  const allowed = await ensureBarberKnowsClient(barberId, clientId);
  if (!allowed) {
    return NextResponse.json(
      { error: "Карточка клиента недоступна" },
      { status: 404 },
    );
  }

  const body = await req.json();
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Некорректный текст заметки" },
      { status: 400 },
    );
  }

  const saved = await prisma.clientBarberNote.upsert({
    where: { clientId_barberId: { clientId, barberId } },
    update: { note: parsed.data.note.trim() },
    create: {
      clientId,
      barberId,
      note: parsed.data.note.trim(),
    },
  });

  return NextResponse.json({
    note: saved.note,
    updatedAt: saved.updatedAt.toISOString(),
  });
}
