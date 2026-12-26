import { NextRequest, NextResponse } from "next/server";
import { ServiceCategory } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const updateServiceSchema = z.object({
  name: z.string().trim().min(2).optional(),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/).optional(),
  indexLabel: z.string().trim().min(1).optional(),
  category: z.nativeEnum(ServiceCategory).optional(),
  description: z.string().trim().min(2).optional(),
  durationMinutes: z.coerce.number().int().min(15).max(300).optional(),
  priceRub: z.coerce.number().int().min(0).optional(),
  imageUrl: z.string().trim().min(1).optional(),
  included: z.array(z.string().trim()).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
  barberIds: z.array(z.string()).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте данные услуги" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const service = await prisma.$transaction(async (tx) => {
      if (d.barberIds) {
        const existingBindings = await tx.barberService.findMany({
          where: { serviceId: id },
        });
        const keepSet = new Set(d.barberIds);
        const existingSet = new Set(existingBindings.map((b) => b.barberId));

        await tx.barberService.deleteMany({
          where: {
            serviceId: id,
            barberId: { notIn: d.barberIds },
          },
        });

        for (const barberId of keepSet) {
          if (!existingSet.has(barberId)) {
            await tx.barberService.create({
              data: { serviceId: id, barberId },
            });
          }
        }
      }

      return tx.service.update({
        where: { id },
        data: {
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(d.indexLabel !== undefined ? { indexLabel: d.indexLabel } : {}),
          ...(d.category !== undefined ? { category: d.category } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.durationMinutes !== undefined ? { durationMinutes: d.durationMinutes } : {}),
          ...(d.priceRub !== undefined ? { priceRub: d.priceRub } : {}),
          ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
          ...(d.included !== undefined ? { included: d.included.filter(Boolean) } : {}),
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        },
        include: {
          barberServices: {
            select: { barberId: true, priceOverrideRub: true, durationOverrideMinutes: true },
          },
          _count: { select: { bookings: true } },
        },
      });
    });

    return NextResponse.json({ service });
  } catch (err) {
    console.error("PATCH /api/admin/services/[id] error:", err);
    return NextResponse.json({ error: "Не удалось обновить услугу" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const bookingsCount = await prisma.booking.count({ where: { serviceId: id } });
  if (bookingsCount > 0) {
    await prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ archived: true });
  }

  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
