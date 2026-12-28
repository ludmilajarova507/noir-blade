import assert from "node:assert/strict";
import { NotificationType, Prisma } from "@prisma/client";
import { prisma } from "../src/lib/prisma";
import { runNotificationCron } from "../src/lib/cron-notifications";

async function warmupNeon() {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function main() {
  console.log("=== Тест идемпотентности NotificationLog и cron-уведомлений ===");
  await warmupNeon();

  const booking = await prisma.booking.findFirst({
    where: {
      notificationLogs: {
        none: { type: NotificationType.REMINDER_24H },
      },
    },
    select: { id: true, token: true },
  });

  assert.ok(booking, "В базе должна быть хотя бы одна запись без REMINDER_24H");

  let createdLogId: string | null = null;
  try {
    // 1. Создаём первую запись NotificationLog
    const first = await prisma.notificationLog.create({
      data: {
        bookingId: booking.id,
        type: NotificationType.REMINDER_24H,
        channel: "TELEGRAM",
        payload: { test: true },
      },
    });
    createdLogId = first.id;

    // 2. Повторная вставка с теми же (bookingId, type) должна упасть с P2002
    let duplicateError: unknown = null;
    try {
      await prisma.notificationLog.create({
        data: {
          bookingId: booking.id,
          type: NotificationType.REMINDER_24H,
          channel: "TELEGRAM",
          payload: { test: "duplicate" },
        },
      });
    } catch (err) {
      duplicateError = err;
    }

    assert.ok(
      duplicateError instanceof Prisma.PrismaClientKnownRequestError &&
        duplicateError.code === "P2002",
      `Ожидалась ошибка уникальности P2002 для (bookingId, type), получено: ${String(duplicateError)}`,
    );
    console.log("OK: Повторная запись NotificationLog(bookingId, REMINDER_24H) отклонена с P2002.");

    // 3. Запуск runNotificationCron() должен отработать чисто и вернуть структурированный отчёт
    const result = await runNotificationCron();
    assert.equal(result.ok, true);
    assert.equal(typeof result.botConfigured, "boolean");
    assert.equal(typeof result.reminders24h.candidates, "number");
    assert.equal(typeof result.reminders1h.candidates, "number");
    assert.equal(typeof result.reviewRequests.candidates, "number");

    console.log(
      "OK: runNotificationCron() выполнен успешно:",
      JSON.stringify(result),
    );
  } finally {
    if (createdLogId) {
      await prisma.notificationLog.delete({ where: { id: createdLogId } });
    }
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("CRON IDEMPOTENCY TEST FAILED:", err);
  process.exit(1);
});
