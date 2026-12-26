import "server-only";
import { ServiceCategory } from "@prisma/client";
import { prisma } from "./prisma";
import {
  formatNearestSlotFromDays,
  getBarberMultiDayAvailability,
} from "./slots-db";
import { formatShopDateLabel } from "./time";
import type {
  BarberProfile,
  DayAvailability,
  ReviewItem,
  ServiceCategorySlug,
  ServiceItem,
} from "./types";

const CATEGORY_TO_SLUG: Record<ServiceCategory, ServiceCategorySlug> = {
  HAIRCUTS: "haircuts",
  BEARD: "beard",
  RITUALS: "rituals",
  COMBOS: "combos",
};

const CATEGORY_TO_LABEL: Record<ServiceCategory, string> = {
  HAIRCUTS: "Стрижки",
  BEARD: "Борода",
  RITUALS: "Ритуалы",
  COMBOS: "Комплексы",
};

export interface PublicBarberWithSlot extends BarberProfile {
  nearestSlot: string;
}

export async function getPublicServices(): Promise<ServiceItem[]> {
  const rows = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    index: s.indexLabel,
    name: s.name,
    category: CATEGORY_TO_SLUG[s.category],
    categoryLabel: CATEGORY_TO_LABEL[s.category],
    description: s.description,
    durationMinutes: s.durationMinutes,
    priceRub: s.priceRub,
    imageUrl: s.imageUrl,
    included: s.included,
    featured: s.isFeatured,
  }));
}

function mapBarberRow(
  b: {
    id: string;
    slug: string;
    chairNumber: string;
    name: string;
    grade: string;
    experienceYears: number;
    ratingCache: number;
    reviewsCountCache: number;
    photoUrl: string;
    shortBio: string;
    fullBio: string;
    approach: string;
    specializations: string[];
    portfolioItems: Array<{
      id: string;
      imageUrl: string;
      title: string;
      serviceTag: string;
      caption: string;
    }>;
    barberServices: Array<{
      priceOverrideRub: number | null;
      durationOverrideMinutes: number | null;
      service: { slug: string; priceRub: number; durationMinutes: number };
    }>;
    workingSchedules: Array<{
      dayOfWeek: number;
      isWorkingDay: boolean;
      startTime: string;
      endTime: string;
      lunchStart: string | null;
      lunchEnd: string | null;
    }>;
  },
): BarberProfile {
  const firstWork = b.workingSchedules.find((s) => s.isWorkingDay);
  return {
    id: b.id,
    slug: b.slug,
    chairNumber: b.chairNumber,
    name: b.name,
    grade: b.grade,
    experienceYears: b.experienceYears,
    rating: b.ratingCache,
    reviewsCount: b.reviewsCountCache,
    photoUrl: b.photoUrl,
    shortBio: b.shortBio,
    fullBio: b.fullBio,
    approach: b.approach,
    specializations: b.specializations,
    daysOff: b.workingSchedules.filter((s) => !s.isWorkingDay).map((s) => s.dayOfWeek),
    workStartHour: firstWork ? Number(firstWork.startTime.slice(0, 2)) : 10,
    workEndHour: firstWork ? Number(firstWork.endTime.slice(0, 2)) : 22,
    lunchStartHour: firstWork?.lunchStart ? Number(firstWork.lunchStart.slice(0, 2)) : 14,
    lunchEndHour: firstWork?.lunchEnd ? Number(firstWork.lunchEnd.slice(0, 2)) : 15,
    portfolio: b.portfolioItems.map((p) => ({
      id: p.id,
      imageUrl: p.imageUrl,
      title: p.title,
      serviceTag: p.serviceTag,
      caption: p.caption,
    })),
    servicesPricing: b.barberServices.map((bs) => ({
      serviceSlug: bs.service.slug,
      priceRub: bs.priceOverrideRub ?? bs.service.priceRub,
      durationMinutes: bs.durationOverrideMinutes ?? bs.service.durationMinutes,
    })),
  };
}

export async function getPublicBarbers(): Promise<PublicBarberWithSlot[]> {
  const rows = await prisma.barber.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      portfolioItems: { orderBy: { sortOrder: "asc" } },
      barberServices: {
        include: {
          service: { select: { slug: true, priceRub: true, durationMinutes: true } },
        },
      },
      workingSchedules: true,
    },
  });

  const mapped = await Promise.all(
    rows.map(async (row) => {
      const days = await getBarberMultiDayAvailability(row.id, 60, 7);
      return {
        ...mapBarberRow(row),
        nearestSlot: formatNearestSlotFromDays(days),
      };
    }),
  );

  return mapped;
}

export async function getPublicBarberDetail(slug: string): Promise<{
  barber: BarberProfile;
  reviews: ReviewItem[];
  upcomingDays: DayAvailability[];
} | null> {
  const row = await prisma.barber.findFirst({
    where: { slug, isActive: true },
    include: {
      portfolioItems: { orderBy: { sortOrder: "asc" } },
      barberServices: {
        include: {
          service: { select: { slug: true, priceRub: true, durationMinutes: true } },
        },
      },
      workingSchedules: true,
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!row) return null;

  const upcomingDays = await getBarberMultiDayAvailability(row.id, 60, 5);

  return {
    barber: mapBarberRow(row),
    reviews: row.reviews.map((r) => ({
      id: r.id,
      barberSlug: row.slug,
      barberName: row.name,
      serviceName: r.serviceName,
      clientName: r.clientName,
      rating: r.rating,
      dateLabel: formatShopDateLabel(r.createdAt),
      comment: r.comment,
      adminReply: r.adminReply ?? undefined,
    })),
    upcomingDays,
  };
}

export async function getPublicReviews(): Promise<ReviewItem[]> {
  const rows = await prisma.review.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
    include: {
      barber: { select: { slug: true, name: true } },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    barberSlug: r.barber.slug,
    barberName: r.barber.name,
    serviceName: r.serviceName,
    clientName: r.clientName,
    rating: r.rating,
    dateLabel: formatShopDateLabel(r.createdAt),
    comment: r.comment,
    adminReply: r.adminReply ?? undefined,
  }));
}
