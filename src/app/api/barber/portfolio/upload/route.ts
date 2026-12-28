import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireBarberApi } from "@/lib/barber-auth";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: NextRequest) {
  const { barberId, errorResponse } = await requireBarberApi();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Файл изображения не передан" },
        { status: 400 },
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Разрешены только JPG, PNG или WebP" },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Размер файла не должен превышать 4 МБ" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "public", "uploads", "portfolio");
    await mkdir(uploadDir, { recursive: true });

    const filename = `${barberId.slice(0, 12)}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json(
      { imageUrl: `/uploads/portfolio/${filename}` },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/barber/portfolio/upload error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить изображение" },
      { status: 500 },
    );
  }
}
