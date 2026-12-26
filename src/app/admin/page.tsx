import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/barber");

  return (
    <AdminShell adminName={session.name} adminEmail={session.email} />
  );
}
