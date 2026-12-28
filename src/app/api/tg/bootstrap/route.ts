import { NextRequest, NextResponse } from "next/server";
import { verifyTelegramRequest } from "@/lib/telegram-auth";
import { prisma } from "@/lib/prisma";
import { getPublicBarbers, getPublicServices } from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = verifyTelegramRequest(req);
  if (auth.errorResponse) return auth.errorResponse;

  const [services, barbers, client] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
    prisma.client.findUnique({
      where: { telegramUserId: auth.user.telegramUserId },
      select: { id: true, name: true, phone: true, telegramUsername: true },
    }),
  ]);

  const bookings = client
    ? await prisma.booking.findMany({
        where: { clientId: client.id },
        include: {
          barber: { select: { id: true, slug: true, name: true, grade: true, photoUrl: true } },
          service: { select: { id: true, slug: true, name: true } },
        },
        orderBy: { startsAt: "desc" },
        take: 30,
      })
    : [];

  return NextResponse.json({
    telegramUser: auth.user,
    isDemo: auth.isDemo,
    client,
    services,
    barbers,
    bookings: bookings.map((b) => ({
      id: b.id,
      token: b.token,
      startsAt: b.startsAt.toISOString(),
      endsAt: b.endsAt.toISOString(),
      priceRub: b.priceRub,
      durationMinutes: b.durationMinutes,
      status: b.status,
      barber: b.barber,
      service: b.service,
    })),
  });
}
