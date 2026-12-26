import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const portfolioItemSchema = z.object({
  id: z.string().optional(),
  imageUrl: z.string().min(1),
  title: z.string().trim().min(1),
  serviceTag: z.string().trim().min(1),
  caption: z.string().trim().default(""),
});

const createBarberSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/, "Slug: только латиница, цифры и дефис"),
  chairNumber: z.string().trim().min(1).default("05"),
  grade: z.string().trim().min(2),
  experienceYears: z.coerce.number().int().min(0).max(60),
  shortBio: z.string().trim().min(2),
  fullBio: z.string().trim().default(""),
  approach: z.string().trim().default(""),
  specializations: z.array(z.string().trim()).default([]),
  photoUrl: z.string().trim().min(1).default("/images/barber-artem.jpg"),
  telegramChatId: z.string().trim().optional().nullable(),
  sortOrder: z.coerce.number().int().default(10),
  isActive: z.boolean().default(true),
  loginEmail: z.string().trim().email().optional().or(z.literal("")),
  loginPassword: z.string().min(6).optional().or(z.literal("")),
  portfolioItems: z.array(portfolioItemSchema).default([]),
});

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const barbers = await prisma.barber.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      user: { select: { id: true, email: true } },
      portfolioItems: { orderBy: { sortOrder: "asc" } },
      barberServices: true,
      _count: { select: { bookings: true, reviews: true } },
    },
  });

  return NextResponse.json({ barbers });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = createBarberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте поля мастера" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const existingSlug = await prisma.barber.findUnique({ where: { slug: d.slug } });
    if (existingSlug) {
      return NextResponse.json({ error: "Мастер с таким slug уже существует" }, { status: 409 });
    }

    const email = d.loginEmail ? d.loginEmail.toLowerCase() : null;
    if (email) {
      if (!d.loginPassword) {
        return NextResponse.json(
          { error: "Укажите пароль (минимум 6 символов) для нового логина мастера" },
          { status: 400 },
        );
      }
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return NextResponse.json({ error: "Пользователь с таким email уже существует" }, { status: 409 });
      }
    }

    const passwordHash = email && d.loginPassword ? await bcrypt.hash(d.loginPassword, 10) : null;

    const barber = await prisma.$transaction(async (tx) => {
      let userId: string | null = null;
      if (email && passwordHash) {
        const user = await tx.user.create({
          data: {
            email,
            passwordHash,
            role: Role.BARBER,
            name: d.name,
          },
        });
        userId = user.id;
      }

      const created = await tx.barber.create({
        data: {
          userId,
          slug: d.slug,
          chairNumber: d.chairNumber,
          name: d.name,
          grade: d.grade,
          experienceYears: d.experienceYears,
          shortBio: d.shortBio,
          fullBio: d.fullBio || d.shortBio,
          approach: d.approach || d.shortBio,
          specializations: d.specializations.filter(Boolean),
          photoUrl: d.photoUrl,
          telegramChatId: d.telegramChatId || null,
          sortOrder: d.sortOrder,
          isActive: d.isActive,
          portfolioItems: {
            create: d.portfolioItems.map((item, idx) => ({
              imageUrl: item.imageUrl,
              title: item.title,
              serviceTag: item.serviceTag,
              caption: item.caption,
              sortOrder: idx + 1,
            })),
          },
          workingSchedules: {
            create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
              dayOfWeek,
              isWorkingDay: dayOfWeek !== 1,
              startTime: "10:00",
              endTime: "22:00",
              lunchStart: "14:00",
              lunchEnd: "15:00",
            })),
          },
        },
        include: {
          user: { select: { id: true, email: true } },
          portfolioItems: { orderBy: { sortOrder: "asc" } },
          _count: { select: { bookings: true, reviews: true } },
        },
      });
      return created;
    });

    return NextResponse.json({ barber }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/barbers error:", err);
    return NextResponse.json({ error: "Не удалось создать мастера" }, { status: 500 });
  }
}
