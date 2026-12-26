import { NextRequest, NextResponse } from "next/server";
import { ServiceCategory } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const serviceSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  indexLabel: z.string().trim().min(1).default("11"),
  category: z.nativeEnum(ServiceCategory),
  description: z.string().trim().min(2),
  durationMinutes: z.coerce.number().int().min(15).max(300),
  priceRub: z.coerce.number().int().min(0),
  imageUrl: z.string().trim().min(1).default("/images/lookbook-3.jpg"),
  included: z.array(z.string().trim()).default([]),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(20),
  isActive: z.boolean().default(true),
  barberIds: z.array(z.string()).default([]),
});

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      barberServices: {
        select: { barberId: true, priceOverrideRub: true, durationOverrideMinutes: true },
      },
      _count: { select: { bookings: true } },
    },
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте поля услуги" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const clash = await prisma.service.findUnique({ where: { slug: d.slug } });
    if (clash) {
      return NextResponse.json({ error: "Услуга с таким slug уже существует" }, { status: 409 });
    }

    const service = await prisma.service.create({
      data: {
        name: d.name,
        slug: d.slug,
        indexLabel: d.indexLabel,
        category: d.category,
        description: d.description,
        durationMinutes: d.durationMinutes,
        priceRub: d.priceRub,
        imageUrl: d.imageUrl,
        included: d.included.filter(Boolean),
        isFeatured: d.isFeatured,
        sortOrder: d.sortOrder,
        isActive: d.isActive,
        barberServices: {
          create: d.barberIds.map((barberId) => ({ barberId })),
        },
      },
      include: {
        barberServices: {
          select: { barberId: true, priceOverrideRub: true, durationOverrideMinutes: true },
        },
        _count: { select: { bookings: true } },
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/services error:", err);
    return NextResponse.json({ error: "Не удалось создать услугу" }, { status: 500 });
  }
}
