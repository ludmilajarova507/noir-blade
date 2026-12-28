import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export interface TelegramWebAppUser {
  telegramUserId: string;
  firstName: string;
  lastName: string;
  username: string | null;
}

export function createSignedInitData(
  user: { id: number; first_name: string; last_name?: string; username?: string },
  botToken: string,
  authDateSec = Math.floor(Date.now() / 1000),
): string {
  const params = new URLSearchParams();
  params.set("auth_date", String(authDateSec));
  params.set("query_id", "AAHdF6IQAAAAAN0XohDhrOrc");
  params.set("user", JSON.stringify(user));

  const pairs: string[] = [];
  params.forEach((value, key) => {
    pairs.push(`${key}=${value}`);
  });
  pairs.sort();
  const dataCheckString = pairs.join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();
  const hash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  params.set("hash", hash);
  return params.toString();
}

export function validateTelegramInitData(
  initDataRaw: string,
  botToken: string,
  maxAgeSeconds = 86400,
): TelegramWebAppUser | null {
  if (!initDataRaw || !botToken) return null;

  try {
    const params = new URLSearchParams(initDataRaw);
    const receivedHash = params.get("hash");
    if (!receivedHash || !/^[0-9a-f]{64}$/i.test(receivedHash)) return null;

    const authDateStr = params.get("auth_date");
    const authDate = Number(authDateStr);
    if (!Number.isFinite(authDate) || authDate <= 0) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - authDate) > maxAgeSeconds) return null;

    const pairs: string[] = [];
    params.forEach((value, key) => {
      if (key !== "hash") {
        pairs.push(`${key}=${value}`);
      }
    });
    pairs.sort();
    const dataCheckString = pairs.join("\n");

    const secretKey = crypto
      .createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();
    const expectedHash = crypto
      .createHmac("sha256", secretKey)
      .update(dataCheckString)
      .digest("hex");

    const a = Buffer.from(receivedHash, "hex");
    const b = Buffer.from(expectedHash, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const userRaw = params.get("user");
    if (!userRaw) return null;
    const parsedUser = JSON.parse(userRaw) as {
      id?: number | string;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
    if (!parsedUser.id) return null;

    return {
      telegramUserId: String(parsedUser.id),
      firstName: parsedUser.first_name || "Гость",
      lastName: parsedUser.last_name || "",
      username: parsedUser.username || null,
    };
  } catch {
    return null;
  }
}

export function verifyTelegramRequest(req: NextRequest):
  | { user: TelegramWebAppUser; isDemo: boolean; errorResponse: null }
  | { user: null; isDemo: false; errorResponse: NextResponse } {
  const initDataRaw = req.headers.get("x-telegram-init-data")?.trim() || "";
  const botToken = process.env.TELEGRAM_BOT_TOKEN || "";

  if (initDataRaw) {
    if (!botToken) {
      return {
        user: null,
        isDemo: false,
        errorResponse: NextResponse.json(
          { error: "TELEGRAM_BOT_TOKEN не настроен на сервере" },
          { status: 503 },
        ),
      };
    }
    const validated = validateTelegramInitData(initDataRaw, botToken);
    if (!validated) {
      return {
        user: null,
        isDemo: false,
        errorResponse: NextResponse.json(
          { error: "Недействительная подпись Telegram initData" },
          { status: 401 },
        ),
      };
    }
    return { user: validated, isDemo: false, errorResponse: null };
  }

  // Локальное превью в обычном браузере вне production
  if (
    process.env.NODE_ENV !== "production" &&
    req.headers.get("x-telegram-demo-user") === "1"
  ) {
    return {
      user: {
        telegramUserId: "demo_998001",
        firstName: "Гость",
        lastName: "Ташкент",
        username: "demo_guest",
      },
      isDemo: true,
      errorResponse: null,
    };
  }

  return {
    user: null,
    isDemo: false,
    errorResponse: NextResponse.json(
      { error: "Откройте мини-приложение через Telegram-бот" },
      { status: 401 },
    ),
  };
}
