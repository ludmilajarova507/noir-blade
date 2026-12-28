import "server-only";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { getServerSession, type SessionUser } from "./auth";

export type BarberAuthResult =
  | { session: SessionUser; barberId: string; errorResponse: null }
  | { session: null; barberId: null; errorResponse: NextResponse };

export async function requireBarberApi(): Promise<BarberAuthResult> {
  const session = await getServerSession();
  if (!session) {
    return {
      session: null,
      barberId: null,
      errorResponse: NextResponse.json(
        { error: "Требуется авторизация" },
        { status: 401 },
      ),
    };
  }
  if (session.role !== Role.BARBER || !session.barberId) {
    return {
      session: null,
      barberId: null,
      errorResponse: NextResponse.json(
        { error: "Доступ разрешён только мастеру" },
        { status: 403 },
      ),
    };
  }
  return { session, barberId: session.barberId, errorResponse: null };
}
