import "server-only";
import { Bot, InlineKeyboard, Keyboard, type Context } from "grammy";
import { BookingStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { SHOP_INFO } from "./mock-data";
import { formatShopDateLabel, formatShopTimeHHMM } from "./time";
import { formatPrice } from "./utils";
import { sendBookingCancelledNotifications } from "./telegram-notifications";

const globalForBot = globalThis as unknown as {
  tgBot: Bot | undefined;
};

function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

function buildMainMenuKeyboard(): Keyboard {
  const appUrl = getAppUrl();
  const kb = new Keyboard();
  if (appUrl.startsWith("https://")) {
    kb.webApp("✂️ Записаться", `${appUrl}/tg`).row();
  } else {
    kb.text("✂️ Записаться").row();
  }
  return kb.text("📅 Мои записи").text("📍 Контакты").resized();
}

function buildMiniAppInline(label: string, path = "/tg"): InlineKeyboard {
  const url = `${getAppUrl()}${path}`;
  const kb = new InlineKeyboard();
  if (url.startsWith("https://")) {
    kb.webApp(label, url);
  } else {
    kb.url(label, url);
  }
  return kb;
}

export function getTelegramBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  if (globalForBot.tgBot) return globalForBot.tgBot;

  const bot = new Bot(token);

  // /start (включая deep-link booking_<token>)
  bot.command("start", async (ctx) => {
    const payload = typeof ctx.match === "string" ? ctx.match.trim() : "";
    const chatId = String(ctx.chat.id);
    const tgUserId = ctx.from ? String(ctx.from.id) : null;
    const tgUsername = ctx.from?.username ?? null;

    if (payload.startsWith("booking_")) {
      const bookingToken = payload.slice("booking_".length);
      const booking = await prisma.booking.findUnique({
        where: { token: bookingToken },
        include: { client: true, barber: true, service: true },
      });

      if (booking) {
        await prisma.client.update({
          where: { id: booking.clientId },
          data: {
            telegramChatId: chatId,
            ...(tgUserId ? { telegramUserId: tgUserId } : {}),
            ...(tgUsername ? { telegramUsername: tgUsername } : {}),
          },
        });

        const when = `${formatShopDateLabel(booking.startsAt)} в ${formatShopTimeHHMM(booking.startsAt)}`;
        await ctx.reply(
          [
            `<b>Telegram успешно привязан к вашей записи!</b>`,
            ``,
            `Услуга: <b>${booking.service.name}</b>`,
            `Мастер: <b>${booking.barber.name}</b>`,
            `Когда: <b>${when}</b> (Ташкент)`,
            `Стоимость: <b>${formatPrice(booking.priceRub)}</b>`,
            `Адрес: ${SHOP_INFO.address}`,
            ``,
            `Мы пришлём напоминание за 24 часа и за 1 час до визита.`,
          ].join("\n"),
          { parse_mode: "HTML", reply_markup: buildMainMenuKeyboard() },
        );
        return;
      }
    }

    await ctx.reply(
      [
        `<b>NOIR &amp; BLADE · Ташкент</b>`,
        `Премиальный барбершоп-ателье на ${SHOP_INFO.address}.`,
        ``,
        `Выберите действие в меню ниже:`,
      ].join("\n"),
      {
        parse_mode: "HTML",
        reply_markup: buildMainMenuKeyboard(),
      },
    );
  });

  // Кнопка меню «Записаться» (fallback для http://localhost)
  bot.hears("✂️ Записаться", async (ctx) => {
    await ctx.reply("Откройте онлайн-запись NOIR & BLADE:", {
      reply_markup: buildMiniAppInline("Открыть Mini App"),
    });
  });

  // «Мои записи»
  const handleMyBookings = async (ctx: Context) => {
    const chatId = String(ctx.chat?.id ?? "");
    const tgUserId = ctx.from ? String(ctx.from.id) : null;

    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.PENDING] },
        startsAt: { gte: new Date(Date.now() - 2 * 60 * 60_000) },
        client: {
          OR: [
            { telegramChatId: chatId },
            ...(tgUserId ? [{ telegramUserId: tgUserId }] : []),
          ],
        },
      },
      include: { barber: true, service: true },
      orderBy: { startsAt: "asc" },
      take: 10,
    });

    if (bookings.length === 0) {
      await ctx.reply("У вас пока нет предстоящих записей.", {
        reply_markup: buildMiniAppInline("✂️ Записаться"),
      });
      return;
    }

    for (const bk of bookings) {
      const when = `${formatShopDateLabel(bk.startsAt)} в ${formatShopTimeHHMM(bk.startsAt)}`;
      const kb = new InlineKeyboard().text("❌ Отменить", `bk_cancel:${bk.id}`);
      await ctx.reply(
        `<b>${bk.service.name}</b>\nМастер: ${bk.barber.name}\nКогда: <b>${when}</b>\nСумма: ${formatPrice(bk.priceRub)}`,
        { parse_mode: "HTML", reply_markup: kb },
      );
    }
  };

  bot.command("bookings", handleMyBookings);
  bot.hears("📅 Мои записи", handleMyBookings);

  // «Контакты»
  const handleContacts = async (ctx: Context) => {
    const kb = new InlineKeyboard()
      .url("Яндекс Карты", SHOP_INFO.yandexMapsUrl)
      .url("2ГИС", SHOP_INFO.twoGisUrl);
    await ctx.reply(
      [
        `<b>NOIR &amp; BLADE · Контакты</b>`,
        `Адрес: ${SHOP_INFO.address}`,
        `Метро: ${SHOP_INFO.metro}`,
        `Часы работы: ${SHOP_INFO.hours}`,
        `Телефон: ${SHOP_INFO.phone}`,
      ].join("\n"),
      { parse_mode: "HTML", reply_markup: kb },
    );
  };

  bot.command("contacts", handleContacts);
  bot.hears("📍 Контакты", handleContacts);

  // Inline: подтверждение визита
  bot.callbackQuery(/^bk_confirm:(.+)$/, async (ctx) => {
    const bookingId = ctx.match[1];
    const chatId = String(ctx.chat?.id ?? "");
    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, client: { telegramChatId: chatId } },
    });
    if (!booking) {
      await ctx.answerCallbackQuery({ text: "Запись не найдена" });
      return;
    }
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CONFIRMED },
    });
    await ctx.answerCallbackQuery({ text: "Визит подтверждён!" });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
    await ctx.reply("Спасибо! Ваш визит подтверждён. Ждём вас в NOIR & BLADE.");
  });

  // Inline: отмена визита
  bot.callbackQuery(/^bk_cancel:(.+)$/, async (ctx) => {
    const bookingId = ctx.match[1];
    const chatId = String(ctx.chat?.id ?? "");
    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, client: { telegramChatId: chatId } },
    });
    if (!booking) {
      await ctx.answerCallbackQuery({ text: "Запись не найдена" });
      return;
    }
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.CANCELLED },
    });
    await ctx.answerCallbackQuery({ text: "Запись отменена" });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
    await sendBookingCancelledNotifications(bookingId).catch((e) =>
      console.error("TG cancel notify error:", e),
    );
  });

  // Inline: оценка от 1 до 5 звёзд
  bot.callbackQuery(/^rev_rate:(.+):([1-5])$/, async (ctx) => {
    const bookingId = ctx.match[1];
    const rating = Number(ctx.match[2]);
    const chatId = String(ctx.chat?.id ?? "");

    const booking = await prisma.booking.findFirst({
      where: { id: bookingId, client: { telegramChatId: chatId } },
    });
    if (!booking) {
      await ctx.answerCallbackQuery({ text: "Запись не найдена" });
      return;
    }

    await prisma.telegramPendingReview.upsert({
      where: { telegramChatId: chatId },
      update: { bookingId, rating },
      create: { telegramChatId: chatId, bookingId, rating },
    });

    await ctx.answerCallbackQuery({ text: `Оценка ${rating}★ принята!` });
    await ctx.editMessageReplyMarkup({ reply_markup: undefined });
    await ctx.reply(
      `Спасибо за оценку <b>${"★".repeat(rating)}</b>! Напишите короткий комментарий о визите (или отправьте «-», чтобы сохранить без текста).`,
      { parse_mode: "HTML" },
    );
  });

  // Текстовый комментарий к ожидающему отзыву
  bot.on("message:text", async (ctx) => {
    const chatId = String(ctx.chat.id);
    const pending = await prisma.telegramPendingReview.findUnique({
      where: { telegramChatId: chatId },
    });
    if (!pending) return;

    const booking = await prisma.booking.findUnique({
      where: { id: pending.bookingId },
      include: { client: true, service: true },
    });
    if (!booking) {
      await prisma.telegramPendingReview.delete({ where: { telegramChatId: chatId } });
      return;
    }

    const rawText = ctx.message.text.trim();
    const comment = rawText === "-" ? `Оценка ${pending.rating} из 5 (через Telegram).` : rawText;

    await prisma.review.upsert({
      where: { bookingId: booking.id },
      update: { rating: pending.rating, comment },
      create: {
        bookingId: booking.id,
        barberId: booking.barberId,
        serviceName: booking.service.name,
        clientName: booking.client.name,
        rating: pending.rating,
        comment,
        isPublished: true,
      },
    });

    const agg = await prisma.review.aggregate({
      where: { barberId: booking.barberId, isPublished: true },
      _avg: { rating: true },
      _count: { id: true },
    });
    await prisma.barber.update({
      where: { id: booking.barberId },
      data: {
        ratingCache: agg._avg.rating ? Math.round(agg._avg.rating * 100) / 100 : 5.0,
        reviewsCountCache: agg._count.id,
      },
    });

    await prisma.telegramPendingReview.delete({ where: { telegramChatId: chatId } });
    await ctx.reply("Благодарим за отзыв! Он поможет нам становиться ещё лучше.");
  });

  globalForBot.tgBot = bot;
  return bot;
}
