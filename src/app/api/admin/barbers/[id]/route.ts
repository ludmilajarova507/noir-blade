import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const portfolioItemSchema = z.object({
  imageUrl: z.string().min(1),
  title: z.string().trim().min(1),
  serviceTag: z.string().trim().min(1),
  caption: z.string().trim().default(""),
});

const updateBarberSchema = z.object({
  name: z.string().trim().min(2).optional(),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/).optional(),
  chairNumber: z.string().trim().min(1).optional(),
  grade: z.string().trim().min(2).optional(),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
  shortBio: z.string().trim().min(2).optional(),
  fullBio: z.string().trim().optional(),
  approach: z.string().trim().optional(),
  specializations: z.array(z.string().trim()).optional(),
  photoUrl: z.string().trim().min(1).optional(),
  telegramChatId: z.string().trim().optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
  isActive: z.boolean().optional(),
  loginEmail: z.string().trim().email().optional().or(z.literal("")),
  loginPassword: z.string().min(6).optional().or(z.literal("")),
  portfolioItems: z.array(portfolioItemSchema).optional(),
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
    const parsed = updateBarberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте данные мастера" },
        { status: 400 },
      );
    }

    const existing = await prisma.barber.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Мастер не найден" }, { status: 404 });
    }

    const d = parsed.data;
    if (d.slug && d.slug !== existing.slug) {
      const taken = await prisma.barber.findUnique({ where: { slug: d.slug } });
      if (taken) {
        return NextResponse.json({ error: "Этот slug уже занят" }, { status: 409 });
      }
    }

    const passwordHash =
      d.loginPassword && d.loginPassword.length >= 6
        ? await bcrypt.hash(d.loginPassword, 10)
        : null;

    const updated = await prisma.$transaction(async (tx) => {
      let userId = existing.userId;
      const email = d.loginEmail ? d.loginEmail.toLowerCase() : null;

      if (email) {
        if (existing.user) {
          if (email !== existing.user.email) {
            const clash = await tx.user.findUnique({ where: { email } });
            if (clash && clash.id !== existing.user.id) {
              throw new Error("EMAIL_TAKEN");
            }
          }
          await tx.user.update({
            where: { id: existing.user.id },
            data: {
              email,
              name: d.name ?? existing.name,
              ...(passwordHash ? { passwordHash } : {}),
            },
          });
        } else {
          if (!passwordHash) {
            throw new Error("PASSWORD_REQUIRED");
          }
          const clash = await tx.user.findUnique({ where: { email } });
          if (clash) throw new Error("EMAIL_TAKEN");
          const createdUser = await tx.user.create({
            data: {
              email,
              passwordHash,
              role: Role.BARBER,
              name: d.name ?? existing.name,
            },
          });
          userId = createdUser.id;
        }
      } else if (passwordHash && existing.user) {
        await tx.user.update({
          where: { id: existing.user.id },
          data: { passwordHash },
        });
      }

      if (d.portfolioItems) {
        await tx.barberPortfolioItem.deleteMany({ where: { barberId: id } });
      }

      return tx.barber.update({
        where: { id },
        data: {
          userId,
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.slug !== undefined ? { slug: d.slug } : {}),
          ...(d.chairNumber !== undefined ? { chairNumber: d.chairNumber } : {}),
          ...(d.grade !== undefined ? { grade: d.grade } : {}),
          ...(d.experienceYears !== undefined ? { experienceYears: d.experienceYears } : {}),
          ...(d.shortBio !== undefined ? { shortBio: d.shortBio } : {}),
          ...(d.fullBio !== undefined ? { fullBio: d.fullBio } : {}),
          ...(d.approach !== undefined ? { approach: d.approach } : {}),
          ...(d.specializations !== undefined
            ? { specializations: d.specializations.filter(Boolean) }
            : {}),
          ...(d.photoUrl !== undefined ? { photoUrl: d.photoUrl } : {}),
          ...(d.telegramChatId !== undefined ? { telegramChatId: d.telegramChatId || null } : {}),
          ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
          ...(d.portfolioItems
            ? {
                portfolioItems: {
                  create: d.portfolioItems.map((item, idx) => ({
                    imageUrl: item.imageUrl,
                    title: item.title,
                    serviceTag: item.serviceTag,
                    caption: item.caption,
                    sortOrder: idx + 1,
                  })),
                },
              }
            : {}),
        },
        include: {
          user: { select: { id: true, email: true } },
          portfolioItems: { orderBy: { sortOrder: "asc" } },
          _count: { select: { bookings: true, reviews: true } },
        },
      });
    });

    return NextResponse.json({ barber: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_TAKEN") {
      return NextResponse.json({ error: "Этот email уже используется" }, { status: 409 });
    }
    if (err instanceof Error && err.message === "PASSWORD_REQUIRED") {
      return NextResponse.json(
        { error: "Укажите пароль (минимум 6 символов) для привязки нового логина" },
        { status: 400 },
      );
    }
    console.error("PATCH /api/admin/barbers/[id] error:", err);
    return NextResponse.json({ error: "Не удалось обновить мастера" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const bookingsCount = await prisma.booking.count({ where: { barberId: id } });
  if (bookingsCount > 0) {
    await prisma.barber.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json({ archived: true });
  }

  await prisma.barber.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
