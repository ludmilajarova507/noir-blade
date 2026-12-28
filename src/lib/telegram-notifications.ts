import "server-only";
import { Api, InlineKeyboard } from "grammy";
import { NotificationType, type Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { formatShopDateLabel, formatShopTimeHHMM } from "./time";
import { formatPrice } from "./utils";
import { SHOP_INFO } from "./mock-data";

function getApi(): Api | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  return new Api(token);
}

function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

function formatVisitLine(startsAt: Date): string {
  return `${formatShopDateLabel(startsAt)} в ${formatShopTimeHHMM(startsAt)} (Ташкент)`;
}

async function shouldSend(
  bookingId: string,
  type: NotificationType,
  allowRepeat: boolean,
): Promise<boolean> {
  if (allowRepeat) return true;
  const existing = await prisma.notificationLog.findUnique({
    where: { bookingId_type: { bookingId, type } },
  });
  return !existing;
}

async function recordSent(
  bookingId: string,
  type: NotificationType,
  payload: Prisma.InputJsonValue,
  allowRepeat: boolean,
) {
  if (allowRepeat) {
    await prisma.notificationLog.upsert({
      where: { bookingId_type: { bookingId, type } },
      update: { sentAt: new Date(), payload },
      create: { bookingId, type, channel: "TELEGRAM", payload },
    });
    return;
  }
  await prisma.notificationLog.create({
    data: { bookingId, type, channel: "TELEGRAM", payload },
  });
}

async function loadBookingDetails(bookingId: string) {
  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      client: true,
      barber: true,
      service: true,
    },
  });
}

export async function sendBookingCreatedNotifications(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking) return { sent: false, reason: "NOT_FOUND" as const };
  if (!api) {
    console.info(`[TG_NOOP] CREATED booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  let sentAny = false;
  const when = formatVisitLine(booking.startsAt);

  if (
    booking.client.telegramChatId &&
    (await shouldSend(booking.id, NotificationType.CREATED, false))
  ) {
    const text = [
      `<b>NOIR &amp; BLADE · Запись подтверждена</b>`,
      ``,
      `Услуга: <b>${booking.service.name}</b>`,
      `Мастер: <b>${booking.barber.name}</b> (${booking.barber.grade})`,
      `Когда: <b>${when}</b>`,
      `Стоимость: <b>${formatPrice(booking.priceRub)}</b>`,
      `Адрес: ${SHOP_INFO.address}`,
      ``,
      `Мы напомним за 24 часа и за 1 час до визита.`,
    ].join("\n");
    await api.sendMessage(booking.client.telegramChatId, text, { parse_mode: "HTML" });
    await recordSent(booking.id, NotificationType.CREATED, { chatId: booking.client.telegramChatId }, false);
    sentAny = true;
  }

  if (
    booking.barber.telegramChatId &&
    (await shouldSend(booking.id, NotificationType.BARBER_NEW, false))
  ) {
    const text = [
      `<b>Новая запись к вам</b>`,
      `Клиент: <b>${booking.client.name}</b> (${booking.client.phone})`,
      `Услуга: ${booking.service.name}`,
      `Когда: <b>${when}</b>`,
      `Сумма: ${formatPrice(booking.priceRub)}`,
    ].join("\n");
    await api.sendMessage(booking.barber.telegramChatId, text, { parse_mode: "HTML" });
    await recordSent(booking.id, NotificationType.BARBER_NEW, { chatId: booking.barber.telegramChatId }, false);
    sentAny = true;
  }

  return { sent: sentAny };
}

export async function sendBookingRescheduledNotifications(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking) return { sent: false, reason: "NOT_FOUND" as const };
  if (!api) {
    console.info(`[TG_NOOP] RESCHEDULED booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  const when = formatVisitLine(booking.startsAt);
  if (booking.client.telegramChatId) {
    await api.sendMessage(
      booking.client.telegramChatId,
      `<b>Запись перенесена</b>\n${booking.service.name} · ${booking.barber.name}\nНовое время: <b>${when}</b>\nАдрес: ${SHOP_INFO.address}`,
      { parse_mode: "HTML" },
    );
    await recordSent(booking.id, NotificationType.RESCHEDULED, { when }, true);
  }

  if (booking.barber.telegramChatId) {
    await api.sendMessage(
      booking.barber.telegramChatId,
      `<b>Перенос записи</b>\nКлиент: ${booking.client.name} (${booking.client.phone})\nУслуга: ${booking.service.name}\nНовое время: <b>${when}</b>`,
      { parse_mode: "HTML" },
    );
    await recordSent(booking.id, NotificationType.BARBER_RESCHEDULED, { when }, true);
  }

  return { sent: true };
}

export async function sendBookingCancelledNotifications(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking) return { sent: false, reason: "NOT_FOUND" as const };
  if (!api) {
    console.info(`[TG_NOOP] CANCELLED booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  const when = formatVisitLine(booking.startsAt);
  if (
    booking.client.telegramChatId &&
    (await shouldSend(booking.id, NotificationType.CANCELLED, false))
  ) {
    await api.sendMessage(
      booking.client.telegramChatId,
      `<b>Запись отменена</b>\n${booking.service.name} · ${booking.barber.name}\n${when}\nБудем рады видеть вас снова в NOIR &amp; BLADE.`,
      { parse_mode: "HTML" },
    );
    await recordSent(booking.id, NotificationType.CANCELLED, { when }, false);
  }

  if (
    booking.barber.telegramChatId &&
    (await shouldSend(booking.id, NotificationType.BARBER_CANCELLED, false))
  ) {
    await api.sendMessage(
      booking.barber.telegramChatId,
      `<b>Отмена записи</b>\nКлиент: ${booking.client.name}\nУслуга: ${booking.service.name}\nВремя: ${when} — слот освобождён.`,
      { parse_mode: "HTML" },
    );
    await recordSent(booking.id, NotificationType.BARBER_CANCELLED, { when }, false);
  }

  return { sent: true };
}

export async function sendReminder24h(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking || !booking.client.telegramChatId) {
    return { sent: false, reason: "NO_CHAT_ID" as const };
  }
  if (!(await shouldSend(booking.id, NotificationType.REMINDER_24H, false))) {
    return { sent: false, reason: "ALREADY_SENT" as const };
  }
  if (!api) {
    console.info(`[TG_NOOP] REMINDER_24H booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  const appUrl = getAppUrl();
  const rescheduleUrl = `${appUrl}/tg?tab=bookings&reschedule=${booking.id}`;
  const kb = new InlineKeyboard()
    .text("✅ Подтвердить", `bk_confirm:${booking.id}`)
    .row();
  if (appUrl.startsWith("https://")) {
    kb.webApp("🔄 Перенести", rescheduleUrl);
  } else {
    kb.url("🔄 Перенести", rescheduleUrl);
  }
  kb.text("❌ Отменить", `bk_cancel:${booking.id}`);

  const when = formatVisitLine(booking.startsAt);
  await api.sendMessage(
    booking.client.telegramChatId,
    `<b>Напоминание: визит завтра</b>\n\n${booking.service.name} · <b>${booking.barber.name}</b>\nКогда: <b>${when}</b>\nСтоимость: ${formatPrice(booking.priceRub)}\nАдрес: ${SHOP_INFO.address}`,
    { parse_mode: "HTML", reply_markup: kb },
  );
  await recordSent(booking.id, NotificationType.REMINDER_24H, { when }, false);
  return { sent: true };
}

export async function sendReminder1h(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking || !booking.client.telegramChatId) {
    return { sent: false, reason: "NO_CHAT_ID" as const };
  }
  if (!(await shouldSend(booking.id, NotificationType.REMINDER_1H, false))) {
    return { sent: false, reason: "ALREADY_SENT" as const };
  }
  if (!api) {
    console.info(`[TG_NOOP] REMINDER_1H booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  const when = formatVisitLine(booking.startsAt);
  await api.sendMessage(
    booking.client.telegramChatId,
    `<b>Ждём вас через 1 час</b>\n\n${booking.service.name} · <b>${booking.barber.name}</b>\nВремя: <b>${when}</b>\nАдрес: ${SHOP_INFO.address}\nТелефон: ${SHOP_INFO.phone}`,
    { parse_mode: "HTML" },
  );
  await recordSent(booking.id, NotificationType.REMINDER_1H, { when }, false);
  return { sent: true };
}

export async function sendReviewRequest(bookingId: string) {
  const api = getApi();
  const booking = await loadBookingDetails(bookingId);
  if (!booking || !booking.client.telegramChatId) {
    return { sent: false, reason: "NO_CHAT_ID" as const };
  }
  if (!(await shouldSend(booking.id, NotificationType.REVIEW_REQUEST, false))) {
    return { sent: false, reason: "ALREADY_SENT" as const };
  }
  if (!api) {
    console.info(`[TG_NOOP] REVIEW_REQUEST booking=${booking.token}`);
    return { sent: false, reason: "BOT_NOT_CONFIGURED" as const };
  }

  const kb = new InlineKeyboard()
    .text("1★", `rev_rate:${booking.id}:1`)
    .text("2★", `rev_rate:${booking.id}:2`)
    .text("3★", `rev_rate:${booking.id}:3`)
    .text("4★", `rev_rate:${booking.id}:4`)
    .text("5★", `rev_rate:${booking.id}:5`);

  await api.sendMessage(
    booking.client.telegramChatId,
    `<b>Как прошёл визит?</b>\n\n${booking.service.name} у мастера <b>${booking.barber.name}</b>.\nПожалуйста, оцените работу от 1 до 5 звёзд — это займёт пару секунд.`,
    { parse_mode: "HTML", reply_markup: kb },
  );
  await recordSent(booking.id, NotificationType.REVIEW_REQUEST, { requested: true }, false);
  return { sent: true };
}
