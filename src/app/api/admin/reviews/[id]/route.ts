import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const patchReviewSchema = z.object({
  isPublished: z.boolean().optional(),
  adminReply: z.string().trim().max(1000).nullable().optional(),
});

async function recalcBarberRating(barberId: string) {
  const agg = await prisma.review.aggregate({
    where: { barberId, isPublished: true },
    _avg: { rating: true },
    _count: { id: true },
  });
  await prisma.barber.update({
    where: { id: barberId },
    data: {
      ratingCache: agg._avg.rating ? Math.round(agg._avg.rating * 100) / 100 : 5.0,
      reviewsCountCache: agg._count.id,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные отзыва" }, { status: 400 });
  }

  const review = await prisma.review.update({
    where: { id },
    data: {
      ...(parsed.data.isPublished !== undefined
        ? { isPublished: parsed.data.isPublished }
        : {}),
      ...(parsed.data.adminReply !== undefined
        ? { adminReply: parsed.data.adminReply || null }
        : {}),
    },
    include: {
      barber: { select: { id: true, name: true, slug: true } },
    },
  });

  await recalcBarberRating(review.barberId);
  return NextResponse.json({ review });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.review.delete({ where: { id } });
  await recalcBarberRating(existing.barberId);
  return NextResponse.json({ deleted: true });
}
