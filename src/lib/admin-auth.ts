import "server-only";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getServerSession, type SessionUser } from "./auth";

export type AdminAuthResult =
  | { session: SessionUser; errorResponse: null }
  | { session: null; errorResponse: NextResponse };

export async function requireAdminApi(): Promise<AdminAuthResult> {
  const session = await getServerSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Требуется авторизация" },
        { status: 401 },
      ),
    };
  }
  if (session.role !== Role.ADMIN) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Доступ разрешён только администратору" },
        { status: 403 },
      ),
    };
  }
  return { session, errorResponse: null };
}
