import { NextResponse } from "next/server";
import { getPublicBarbers } from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const barbers = await getPublicBarbers();
    return NextResponse.json({ barbers });
  } catch (err) {
    console.error("GET /api/barbers error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить список мастеров" },
      { status: 500 },
    );
  }
}
