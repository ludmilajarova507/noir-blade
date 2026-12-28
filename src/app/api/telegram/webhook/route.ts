import { NextRequest, NextResponse } from "next/server";
import { webhookCallback } from "grammy";
import { getTelegramBot } from "@/lib/telegram-bot";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    botConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
  });
}

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  if (expectedSecret) {
    const provided = req.headers.get("x-telegram-bot-api-secret-token") || "";
    if (provided !== expectedSecret) {
      return NextResponse.json({ error: "Неверный secret token" }, { status: 401 });
    }
  }

  const bot = getTelegramBot();
  if (!bot) {
    return NextResponse.json(
      { error: "TELEGRAM_BOT_TOKEN не задан" },
      { status: 503 },
    );
  }

  const handleUpdate = webhookCallback(bot, "std/http");
  return handleUpdate(req);
}
