import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN") redirect("/barber");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pb-20 pt-28 text-[#EDE6D6]">
      <div className="reticle-frame w-full max-w-2xl border border-white/12 bg-[#0B0A09] p-8 sm:p-12 space-y-6">
        <span className="reticle-corner reticle-tl" />
        <span className="reticle-corner reticle-tr" />
        <span className="reticle-corner reticle-bl" />
        <span className="reticle-corner reticle-br" />

        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="inline-flex items-center gap-2 text-[#C9A46B]">
            <ShieldCheck className="h-4 w-4" /> RBAC: ADMIN ПОДТВЕРЖДЁН
          </span>
          <span className="border border-white/15 px-2.5 py-1 text-[#8E867B]">
            Шаг 4
          </span>
        </div>

        <h1 className="font-serif text-4xl font-light sm:text-5xl">
          Добро пожаловать, <span className="italic text-[#C9A46B]">{session.name}</span>
        </h1>
        <p className="text-sm leading-relaxed text-[#EDE6D6]/75">
          Вы авторизованы как <strong className="font-mono text-[#EDE6D6]">{session.email}</strong>.
          Защита JWT в httpOnly cookie и проверка роли ADMIN работают. Полная админ-панель
          (CRUD барберов и услуг, редактор расписания, записи, отзывы и аналитика с heatmap)
          откроется на Шаге 4.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <LogoutButton />
          <Link
            href="/"
            className="border border-white/15 px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
          >
            На сайт →
          </Link>
        </div>
      </div>
    </div>
  );
}
