import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { LoginForm } from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getServerSession();
  if (session) {
    redirect(session.role === "ADMIN" ? "/admin" : "/barber");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pb-20 pt-28 text-[#EDE6D6]">
      <LoginForm />
    </div>
  );
}
