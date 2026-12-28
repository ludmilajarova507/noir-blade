import "server-only";
import crypto from "crypto";
import { BookingSource, BookingStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "./prisma";
import { getBarberDayAvailability } from "./slots-db";
import {
  sendBookingCreatedNotifications,
  sendBookingRescheduledNotifications,
} from "./telegram-notifications";
import { shopDateTimeToUtc, normalizePhone } from "./time";
import type { SlotOption } from "./types";

export class BookingValidationError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "BookingValidationError";
  }
}

export class BookingNotFoundError extends Error {
  status = 404;
  constructor(message: string) {
    super(message);
    this.name = "BookingNotFoundError";
  }
}

export class BookingConflictError extends Error {
  status = 409;
  freshSlots: SlotOption[];
  constructor(message: string, freshSlots: SlotOption[]) {
    super(message);
    this.name = "BookingConflictError";
    this.freshSlots = freshSlots;
  }
}

export function isPgExclusionConflict(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const candidate = err as { code?: string; message?: string; meta?: unknown };
  const haystack = `${candidate.code ?? ""} ${candidate.message ?? ""} ${JSON.stringify(candidate.meta ?? {})}`;
  return (
    haystack.includes("23P01") ||
    haystack.includes("booking_no_overlap_per_barber") ||
    haystack.toLowerCase().includes("exclusion constraint")
  );
}

export const createBookingSchema = z
  .object({
    barberId: z.string().min(1).optional(),
    barberSlug: z.string().min(1).optional(),
    serviceId: z.string().min(1).optional(),
    serviceSlug: z.string().min(1).optional(),
    dateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Некорректный формат даты"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Некорректный формат времени"),
    clientName: z.string().trim().min(2, "Укажите имя (минимум 2 символа)").max(100),
    clientPhone: z.string().trim().min(10, "Укажите корректный номер телефона").max(30),
    comment: z.string().trim().max(500).optional(),
    source: z.nativeEnum(BookingSource).optional(),
    status: z.nativeEnum(BookingStatus).optional(),
    telegramUserId: z.string().optional(),
    telegramChatId: z.string().optional(),
    telegramUsername: z.string().optional(),
    skipAvailabilityCheck: z.boolean().optional(),
  })
  .refine((data) => Boolean(data.barberId || data.barberSlug), {
    message: "Выберите мастера",
  })
  .refine((data) => Boolean(data.serviceId || data.serviceSlug), {
    message: "Выберите услугу",
  });

export type CreateBookingInput = z.input<typeof createBookingSchema>;

export interface CreatedBookingDTO {
  id: string;
  token: string;
  startsAt: string;
  endsAt: string;
  priceRub: number;
  durationMinutes: number;
  status: BookingStatus;
  source: BookingSource;
  barber: { id: string; slug: string; name: string; grade: string };
  service: { id: string; slug: string; name: string };
  client: { id: string; name: string; phone: string };
  telegramDeepLink: string;
}

export async function createBooking(
  rawInput: CreateBookingInput,
): Promise<CreatedBookingDTO> {
  const parsed = createBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new BookingValidationError(
      parsed.error.issues[0]?.message || "Проверьте корректность данных записи",
    );
  }

  const input = parsed.data;
  const phone = normalizePhone(input.clientPhone);
  if (!phone) {
    throw new BookingValidationError("Введите корректный номер телефона (+998 XX XXX-XX-XX).");
  }

  const [barber, service] = await Promise.all([
    prisma.barber.findFirst({
      where: {
        isActive: true,
        ...(input.barberId ? { id: input.barberId } : { slug: input.barberSlug }),
      },
    }),
    prisma.service.findFirst({
      where: {
        isActive: true,
        ...(input.serviceId ? { id: input.serviceId } : { slug: input.serviceSlug }),
      },
    }),
  ]);

  if (!barber) {
    throw new BookingNotFoundError("Выбранный мастер не найден или недоступен.");
  }
  if (!service) {
    throw new BookingNotFoundError("Выбранная услуга не найдена или недоступна.");
  }

  const override = await prisma.barberService.findUnique({
    where: {
      barberId_serviceId: {
        barberId: barber.id,
        serviceId: service.id,
      },
    },
  });

  const priceRub = override?.priceOverrideRub ?? service.priceRub;
  const durationMinutes = override?.durationOverrideMinutes ?? service.durationMinutes;
  const startsAt = shopDateTimeToUtc(input.dateISO, input.time);
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);

  if (!input.skipAvailabilityCheck) {
    const day = await getBarberDayAvailability(
      barber.id,
      input.dateISO,
      durationMinutes,
    );
    const slot = day.slots.find((s) => s.time === input.time);
    if (!slot || !slot.available) {
      throw new BookingConflictError(
        "Это время уже занято или недоступно по графику мастера. Выберите другой свободный слот.",
        day.slots,
      );
    }
  }

  const client = await prisma.client.upsert({
    where: { phone },
    update: {
      name: input.clientName,
      ...(input.telegramUserId ? { telegramUserId: input.telegramUserId } : {}),
      ...(input.telegramChatId ? { telegramChatId: input.telegramChatId } : {}),
      ...(input.telegramUsername ? { telegramUsername: input.telegramUsername } : {}),
    },
    create: {
      name: input.clientName,
      phone,
      telegramUserId: input.telegramUserId ?? null,
      telegramChatId: input.telegramChatId ?? null,
      telegramUsername: input.telegramUsername ?? null,
    },
  });

  const token = `nb_${crypto.randomBytes(6).toString("hex")}`;

  let booking;
  try {
    booking = await prisma.booking.create({
      data: {
        token,
        clientId: client.id,
        barberId: barber.id,
        serviceId: service.id,
        startsAt,
        endsAt,
        priceRub,
        durationMinutes,
        status: input.status ?? BookingStatus.CONFIRMED,
        source: input.source ?? BookingSource.WEB,
        comment: input.comment || null,
      },
    });
  } catch (err) {
    if (isPgExclusionConflict(err)) {
      const freshDay = await getBarberDayAvailability(
        barber.id,
        input.dateISO,
        durationMinutes,
      );
      throw new BookingConflictError(
        "Этот слот только что заняли. Список свободного времени обновлён — выберите другое окно.",
        freshDay.slots,
      );
    }
    throw err;
  }

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot";

  void sendBookingCreatedNotifications(booking.id).catch((e) =>
    console.error("TG created notify error:", e),
  );

  return {
    id: booking.id,
    token: booking.token,
    startsAt: booking.startsAt.toISOString(),
    endsAt: booking.endsAt.toISOString(),
    priceRub: booking.priceRub,
    durationMinutes: booking.durationMinutes,
    status: booking.status,
    source: booking.source,
    barber: {
      id: barber.id,
      slug: barber.slug,
      name: barber.name,
      grade: barber.grade,
    },
    service: {
      id: service.id,
      slug: service.slug,
      name: service.name,
    },
    client: {
      id: client.id,
      name: client.name,
      phone: client.phone,
    },
    telegramDeepLink: `https://t.me/${botUsername}?start=booking_${booking.token}`,
  };
}

export async function rescheduleBooking(
  bookingId: string,
  params: { dateISO: string; time: string; barberId?: string },
) {
  const existing = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { barber: true, service: true },
  });
  if (!existing) {
    throw new BookingNotFoundError("Запись не найдена.");
  }

  const targetBarberId = params.barberId || existing.barberId;
  const startsAt = shopDateTimeToUtc(params.dateISO, params.time);
  const endsAt = new Date(startsAt.getTime() + existing.durationMinutes * 60_000);

  const day = await getBarberDayAvailability(
    targetBarberId,
    params.dateISO,
    existing.durationMinutes,
  );
  const targetSlot = day.slots.find((s) => s.time === params.time);
  const sameSlot =
    targetBarberId === existing.barberId &&
    startsAt.getTime() === existing.startsAt.getTime();

  if (!sameSlot && (!targetSlot || !targetSlot.available)) {
    throw new BookingConflictError(
      "Выбранное время уже занято или недоступно по графику.",
      day.slots,
    );
  }

  try {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        barberId: targetBarberId,
        startsAt,
        endsAt,
        status: BookingStatus.CONFIRMED,
      },
      include: { client: true, barber: true, service: true },
    });
    void sendBookingRescheduledNotifications(updated.id).catch((e) =>
      console.error("TG reschedule notify error:", e),
    );
    return updated;
  } catch (err) {
    if (isPgExclusionConflict(err)) {
      const freshDay = await getBarberDayAvailability(
        targetBarberId,
        params.dateISO,
        existing.durationMinutes,
      );
      throw new BookingConflictError(
        "Этот слот только что заняли. Выберите другое время.",
        freshDay.slots,
      );
    }
    throw err;
  }
}
