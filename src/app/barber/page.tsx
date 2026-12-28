import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { BarberShell } from "@/components/barber/BarberShell";

export const dynamic = "force-dynamic";

export default async function BarberCabinetPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.role !== "BARBER") redirect("/admin");

  return (
    <BarberShell
      barberName={session.name}
      barberEmail={session.email}
      barberSlug={session.barberSlug}
    />
  );
}
