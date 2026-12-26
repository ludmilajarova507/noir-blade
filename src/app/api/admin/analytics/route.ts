import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { computeAdminAnalytics } from "@/lib/analytics";
import { addDaysISO, getShopTodayISO } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const sp = req.nextUrl.searchParams;
    const period = sp.get("period") || "month";
    const barberId = sp.get("barberId") || null;
    const todayISO = getShopTodayISO();

    let fromISO = sp.get("from") || "";
    let toISO = sp.get("to") || "";

    if (period === "day") {
      fromISO = todayISO;
      toISO = todayISO;
    } else if (period === "week") {
      fromISO = addDaysISO(todayISO, -6);
      toISO = addDaysISO(todayISO, 6);
    } else if (period === "month") {
      fromISO = addDaysISO(todayISO, -29);
      toISO = addDaysISO(todayISO, 14);
    } else if (
      !/^\d{4}-\d{2}-\d{2}$/.test(fromISO) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(toISO)
    ) {
      fromISO = addDaysISO(todayISO, -29);
      toISO = todayISO;
    }

    if (toISO < fromISO) {
      return NextResponse.json(
        { error: "Дата окончания раньше даты начала" },
        { status: 400 },
      );
    }

    const analytics = await computeAdminAnalytics({ fromISO, toISO, barberId });
    return NextResponse.json(analytics);
  } catch (err) {
    console.error("GET /api/admin/analytics error:", err);
    return NextResponse.json(
      { error: "Не удалось рассчитать аналитику" },
      { status: 500 },
    );
  }
}
