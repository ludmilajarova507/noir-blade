import { redirect } from "next/navigation";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const dynamic = "force-dynamic";

export default async function BarberCabinetPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.role !== "BARBER") redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pb-20 pt-28 text-[#EDE6D6]">
      <div className="reticle-frame w-full max-w-2xl border border-white/12 bg-[#0B0A09] p-8 sm:p-12 space-y-6">
        <span className="reticle-corner reticle-tl" />
        <span className="reticle-corner reticle-tr" />
        <span className="reticle-corner reticle-bl" />
        <span className="reticle-corner reticle-br" />

        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="inline-flex items-center gap-2 text-[#C9A46B]">
            <Scissors className="h-4 w-4" /> RBAC: BARBER ПОДТВЕРЖДЁН
          </span>
          <span className="border border-white/15 px-2.5 py-1 text-[#8E867B]">
            Шаг 5
          </span>
        </div>

        <h1 className="font-serif text-4xl font-light sm:text-5xl">
          Кабинет мастера: <span className="italic text-[#C9A46B]">{session.name}</span>
        </h1>
        <p className="text-sm leading-relaxed text-[#EDE6D6]/75">
          Вы авторизованы как <strong className="font-mono text-[#EDE6D6]">{session.email}</strong>.
          Полный личный кабинет мастера (своё расписание, смена статусов, карточка клиента
          с приватными заметками, исключения, портфолио и личная статистика) откроется на Шаге 5.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <LogoutButton />
          {session.barberSlug ? (
            <Link
              href={`/barbers/${session.barberSlug}`}
              className="border border-[#C9A46B]/60 px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]"
            >
              Моя страница на сайте →
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
