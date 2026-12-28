import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function readCronSecret(): string {
  if (process.env.CRON_SECRET) return process.env.CRON_SECRET;
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return "";
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("CRON_SECRET=")) {
      return trimmed
        .slice("CRON_SECRET=".length)
        .replace(/^["']|["']$/g, "")
        .trim();
    }
  }
  return "";
}

test.describe("NOIR & BLADE — E2E Smoke & Integration Suite", () => {
  test("1. Главная страница (/): Ташкент, цены в сум, 8 мастеров и карта Leaflet", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("body")).toContainText("NOIR");
    await expect(page.locator("body")).toContainText("сум");
    await expect(page.locator("body")).toContainText("+998");
    await expect(page.locator("body")).toContainText("Восемь");
    await expect(page.locator(".nb-leaflet-map")).toBeVisible();
  });

  test("2. Услуги (/services) и страница мастера (/barbers/artem-volkov) с Lightbox", async ({
    page,
  }) => {
    await page.goto("/services");
    await expect(page.getByRole("button", { name: "Стрижки" })).toBeVisible();
    await page.getByRole("button", { name: "Стрижки" }).click();
    await expect(page.locator("body")).toContainText("Авторская стрижка");

    await page.goto("/barbers/artem-volkov");
    await expect(page.locator("h1")).toContainText("Артём Волков");
    const lightboxBtn = page.getByRole("button", {
      name: "Открыть фото в полноэкранном режиме",
    });
    await expect(lightboxBtn).toBeVisible();
    await lightboxBtn.click();
    await expect(
      page.getByRole("button", { name: "Закрыть просмотр" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Закрыть просмотр" }),
    ).toBeHidden();
  });

  test("3. Онлайн-запись (/booking): загрузка живых слотов из Neon и переход к контактам", async ({
    page,
  }) => {
    await page.goto(
      "/booking?service=muzhskaya-strizhka&barber=artem-volkov",
    );
    await expect(page.locator("body")).toContainText("Артём Волков");
    await expect(
      page.getByText("Реальное время · btree_gist"),
    ).toBeVisible({ timeout: 15_000 });

    // Находим первую доступную кнопку времени (формат HH:MM)
    const availableSlot = page
      .locator("button:not([disabled])")
      .filter({ hasText: /^\d{2}:\d{2}$/ })
      .first();
    await expect(availableSlot).toBeVisible();
    await availableSlot.click();

    await page.getByRole("button", { name: /Далее: ваши данные/i }).click();
    await expect(page.getByText("Контактные данные")).toBeVisible();
    await expect(page.locator('input[type="tel"]')).toHaveValue(/\+998/);
  });

  test("4. Админ-панель (/admin): редирект на /login, вход, аналитика 7×12 и 8 мастеров", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    await page.locator('input[type="email"]').fill("admin@noirblade.uz");
    await page.locator('input[type="password"]').fill("Admin123!");
    await page.getByRole("button", { name: /^Войти$/i }).click();

    await expect(page).toHaveURL(/\/admin/, { timeout: 15_000 });
    await expect(page.locator("h1")).toContainText("Управление");
    await expect(page.getByText("Выручка (факт)")).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      page.getByText("Тепловая карта загрузки (дни недели × часы)"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Мастера" }).click();
    await expect(page.locator("article")).toHaveCount(8, { timeout: 15_000 });
  });

  test("5. Кабинет мастера (/barber): вход, карточка клиента, вкладки и защита /admin", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.locator('input[type="email"]').fill("artem@noirblade.uz");
    await page.locator('input[type="password"]').fill("Barber123!");
    await page.getByRole("button", { name: /^Войти$/i }).click();

    await expect(page).toHaveURL(/\/barber/, { timeout: 15_000 });
    await expect(page.locator("h1")).toContainText("Кабинет");
    await expect(page.getByRole("button", { name: "Записи и клиенты" })).toBeVisible();

    const cardBtn = page.getByRole("button", { name: /Карточка/i }).first();
    await expect(cardBtn).toBeVisible({ timeout: 15_000 });
    await cardBtn.click();
    await expect(page.locator("textarea")).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: "Закрыть карточку клиента" }).click();
    await expect(page.locator("textarea")).toBeHidden();

    await page.getByRole("button", { name: "График и исключения" }).click();
    await page.getByRole("button", { name: "Профиль и портфолио" }).click();
    await page.getByRole("button", { name: "Статистика и отзывы" }).click();

    // Проверка RBAC: мастер не должен попадать в /admin
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test("6. Telegram Mini App (/tg), webhook и защита /api/cron/notifications", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tg");
    // В Mini App скрыта десктопная шапка сайта
    await expect(page.locator("header a[href='/services']")).toHaveCount(0);
    await expect(page.locator("body")).toContainText(/NOIR|Записаться|Мои записи/i);

    const webhookRes = await request.get("/api/telegram/webhook");
    expect(webhookRes.status()).toBe(200);
    const webhookJson = await webhookRes.json();
    expect(webhookJson.ok).toBe(true);

    const cronUnauth = await request.get("/api/cron/notifications");
    expect(cronUnauth.status()).toBe(401);

    const secret = readCronSecret();
    expect(secret.length).toBeGreaterThan(0);

    const cronAuth = await request.get("/api/cron/notifications", {
      headers: { Authorization: `Bearer ${secret}` },
    });
    expect(cronAuth.status()).toBe(200);
    const cronJson = await cronAuth.json();
    expect(cronJson.ok).toBe(true);
    expect(cronJson).toHaveProperty("reminders24h");
    expect(cronJson).toHaveProperty("reminders1h");
    expect(cronJson).toHaveProperty("reviewRequests");
  });
});
