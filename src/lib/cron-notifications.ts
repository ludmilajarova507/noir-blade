import "server-only";
import { BookingStatus, NotificationType } from "@prisma/client";
import { prisma } from "./prisma";
import {
  sendReminder1h,
  sendReminder24h,
  sendReviewRequest,
} from "./telegram-notifications";

export interface CronBucketResult {
  candidates: number;
  sent: number;
  skipped: number;
  failed: number;
}

export interface CronRunResult {
  ok: true;
  timestamp: string;
  botConfigured: boolean;
  reminders24h: CronBucketResult;
  reminders1h: CronBucketResult;
  reviewRequests: CronBucketResult;
}

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

async function processBucket(
  bookingIds: string[],
  sender: (bookingId: string) => Promise<{ sent: boolean; reason?: string }>,
  label: string,
): Promise<CronBucketResult> {
  const result: CronBucketResult = {
    candidates: bookingIds.length,
    sent: 0,
    skipped: 0,
    failed: 0,
  };

  for (const bookingId of bookingIds) {
    try {
      const outcome = await sender(bookingId);
      if (outcome.sent) {
        result.sent += 1;
      } else {
        result.skipped += 1;
      }
    } catch (err) {
      result.failed += 1;
      console.error(`[CRON:${label}] Ошибка отправки для booking=${bookingId}:`, err);
    }
  }

  return result;
}

/**
 * Запускает один проход планировщика Telegram-уведомлений:
 * - Напоминание за 24 часа (окно [23ч, 25ч])
 * - Напоминание за 1 час (окно [30мин, 90мин])
 * - Запрос отзыва после визита (COMPLETED за последние 48ч либо CONFIRMED и endsAt <= now - 30мин)
 *
 * Идемпотентность гарантируется проверкой `notificationLogs` и уникальным индексом
 * `NotificationLog(bookingId, type)` в PostgreSQL.
 */
export async function runNotificationCron(now: Date = new Date()): Promise<CronRunResult> {
  const nowMs = now.getTime();
  const botConfigured = Boolean(process.env.TELEGRAM_BOT_TOKEN);

  const rem24From = new Date(nowMs + 23 * HOUR_MS);
  const rem24To = new Date(nowMs + 25 * HOUR_MS);

  const rem1From = new Date(nowMs + 30 * MINUTE_MS);
  const rem1To = new Date(nowMs + 90 * MINUTE_MS);

  const reviewLookback = new Date(nowMs - 48 * HOUR_MS);
  const reviewEndedBefore = new Date(nowMs - 30 * MINUTE_MS);

  const [candidates24h, candidates1h, candidatesReview] = await Promise.all([
    prisma.booking.findMany({
      where: {
        startsAt: { gte: rem24From, lte: rem24To },
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        client: { telegramChatId: { not: null } },
        notificationLogs: { none: { type: NotificationType.REMINDER_24H } },
      },
      select: { id: true },
      orderBy: { startsAt: "asc" },
    }),
    prisma.booking.findMany({
      where: {
        startsAt: { gte: rem1From, lte: rem1To },
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        client: { telegramChatId: { not: null } },
        notificationLogs: { none: { type: NotificationType.REMINDER_1H } },
      },
      select: { id: true },
      orderBy: { startsAt: "asc" },
    }),
    prisma.booking.findMany({
      where: {
        client: { telegramChatId: { not: null } },
        review: { is: null },
        notificationLogs: { none: { type: NotificationType.REVIEW_REQUEST } },
        OR: [
          {
            status: BookingStatus.COMPLETED,
            updatedAt: { gte: reviewLookback },
          },
          {
            status: BookingStatus.CONFIRMED,
            endsAt: { lte: reviewEndedBefore, gte: reviewLookback },
          },
        ],
      },
      select: { id: true },
      orderBy: { endsAt: "asc" },
    }),
  ]);

  const [reminders24h, reminders1h, reviewRequests] = await Promise.all([
    processBucket(
      candidates24h.map((b) => b.id),
      sendReminder24h,
      "REMINDER_24H",
    ),
    processBucket(
      candidates1h.map((b) => b.id),
      sendReminder1h,
      "REMINDER_1H",
    ),
    processBucket(
      candidatesReview.map((b) => b.id),
      sendReviewRequest,
      "REVIEW_REQUEST",
    ),
  ]);

  return {
    ok: true,
    timestamp: now.toISOString(),
    botConfigured,
    reminders24h,
    reminders1h,
    reviewRequests,
  };
}
