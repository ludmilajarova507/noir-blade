import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { runNotificationCron } from "@/lib/cron-notifications";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest, expectedSecret: string): boolean {
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const customHeader = (req.headers.get("x-cron-secret") ?? "").trim();
  const provided = bearerToken || customHeader;

  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedSecret, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function handleCron(req: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET ?? "";
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "CRON_SECRET не задан в переменных окружения" },
      { status: 503 },
    );
  }

  if (!isAuthorized(req, expectedSecret)) {
    return NextResponse.json({ error: "Неверный CRON_SECRET" }, { status: 401 });
  }

  try {
    const result = await runNotificationCron();
    return NextResponse.json(result);
  } catch (err) {
    console.error("[API:/api/cron/notifications] Ошибка выполнения cron:", err);
    return NextResponse.json(
      { error: "Ошибка выполнения планировщика уведомлений" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}
