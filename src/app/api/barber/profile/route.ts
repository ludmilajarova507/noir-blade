import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireBarberApi } from "@/lib/barber-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const portfolioSchema = z.object({
  imageUrl: z.string().min(1),
  title: z.string().trim().min(1),
  serviceTag: z.string().trim().min(1),
  caption: z.string().trim().default(""),
});

const patchProfileSchema = z.object({
  shortBio: z.string().trim().min(2).max(400),
  fullBio: z.string().trim().min(2).max(2000),
  approach: z.string().trim().min(2).max(800),
  specializations: z.array(z.string().trim().min(1)).max(12),
  portfolioItems: z.array(portfolioSchema).max(30),
});

export async function GET() {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const barber = await prisma.barber.findUnique({
    where: { id: barberId },
    select: {
      id: true,
      slug: true,
      name: true,
      grade: true,
      chairNumber: true,
      photoUrl: true,
      shortBio: true,
      fullBio: true,
      approach: true,
      specializations: true,
      portfolioItems: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!barber) {
    return NextResponse.json({ error: "Профиль не найден" }, { status: 404 });
  }

  return NextResponse.json({ profile: barber });
}

export async function PATCH(req: NextRequest) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  const body = await req.json();
  const parsed = patchProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Проверьте данные профиля" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const profile = await prisma.$transaction(async (tx) => {
    await tx.barberPortfolioItem.deleteMany({ where: { barberId } });
    return tx.barber.update({
      where: { id: barberId },
      data: {
        shortBio: d.shortBio,
        fullBio: d.fullBio,
        approach: d.approach,
        specializations: d.specializations,
        portfolioItems: {
          create: d.portfolioItems.map((item, idx) => ({
            imageUrl: item.imageUrl,
            title: item.title,
            serviceTag: item.serviceTag,
            caption: item.caption,
            sortOrder: idx + 1,
          })),
        },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        grade: true,
        chairNumber: true,
        photoUrl: true,
        shortBio: true,
        fullBio: true,
        approach: true,
        specializations: true,
        portfolioItems: { orderBy: { sortOrder: "asc" } },
      },
    });
  });

  return NextResponse.json({ profile });
}
