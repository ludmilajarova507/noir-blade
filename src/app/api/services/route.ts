import { NextResponse } from "next/server";
import { getPublicServices } from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const services = await getPublicServices();
    return NextResponse.json({ services });
  } catch (err) {
    console.error("GET /api/services error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить список услуг" },
      { status: 500 },
    );
  }
}
