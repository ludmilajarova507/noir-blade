import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getBarberMultiDayAvailability } from "@/lib/slots-db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const barberId = sp.get("barberId");
    const barberSlug = sp.get("barberSlug");
    const serviceId = sp.get("serviceId");
    const serviceSlug = sp.get("serviceSlug");
    const dateParam = sp.get("date");
    const daysParam = Number(sp.get("days") ?? "10");
    const daysCount = Number.isFinite(daysParam)
      ? Math.min(Math.max(Math.floor(daysParam), 1), 30)
      : 10;

    if (!barberId && !barberSlug) {
      return NextResponse.json(
        { error: "Укажите barberId или barberSlug" },
        { status: 400 },
      );
    }

    const barber = await prisma.barber.findFirst({
      where: {
        isActive: true,
        ...(barberId ? { id: barberId } : { slug: barberSlug ?? "" }),
      },
      select: { id: true, slug: true, name: true },
    });

    if (!barber) {
      return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
    }

    let durationMinutes = 60;
    let priceRub = 0;
    let resolvedServiceSlug: string | null = null;

    if (serviceId || serviceSlug) {
      const service = await prisma.service.findFirst({
        where: {
          isActive: true,
          ...(serviceId ? { id: serviceId } : { slug: serviceSlug ?? "" }),
        },
      });
      if (!service) {
        return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
      }
      const override = await prisma.barberService.findUnique({
        where: {
          barberId_serviceId: {
            barberId: barber.id,
            serviceId: service.id,
          },
        },
      });
      durationMinutes = override?.durationOverrideMinutes ?? service.durationMinutes;
      priceRub = override?.priceOverrideRub ?? service.priceRub;
      resolvedServiceSlug = service.slug;
    }

    const startDateISO =
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : undefined;

    const days = await getBarberMultiDayAvailability(
      barber.id,
      durationMinutes,
      daysCount,
      startDateISO,
    );

    return NextResponse.json({
      barberId: barber.id,
      barberSlug: barber.slug,
      serviceSlug: resolvedServiceSlug,
      durationMinutes,
      priceRub,
      days,
    });
  } catch (err) {
    console.error("GET /api/slots error:", err);
    return NextResponse.json(
      { error: "Не удалось рассчитать свободные слоты" },
      { status: 500 },
    );
  }
}
