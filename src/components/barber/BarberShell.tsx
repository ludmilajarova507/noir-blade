"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  Image as ImageIcon,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { cn } from "@/lib/utils";
import { BarberBookingsTab } from "./BarberBookingsTab";
import { BarberScheduleTab } from "./BarberScheduleTab";
import { BarberProfileTab } from "./BarberProfileTab";
import { BarberStatsTab } from "./BarberStatsTab";

type TabId = "bookings" | "schedule" | "profile" | "stats";

const TABS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "bookings", label: "Записи и клиенты", icon: ClipboardList },
  { id: "schedule", label: "График и исключения", icon: CalendarClock },
  { id: "profile", label: "Профиль и портфолио", icon: ImageIcon },
  { id: "stats", label: "Статистика и отзывы", icon: BarChart3 },
];

export function BarberShell({
  barberName,
  barberEmail,
  barberSlug,
}: {
  barberName: string;
  barberEmail: string;
  barberSlug: string | null;
}) {
  const [tab, setTab] = useState<TabId>("bookings");

  return (
    <div className="min-h-screen bg-[#050505] pb-24 pt-28 text-[#EDE6D6] sm:pt-32">
      <div className="mx-auto max-w-[1440px] space-y-8 px-5 sm:px-8 lg:px-12">
        <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ BARBER CABINET · ТАШКЕНТ
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4.2rem)] font-light leading-[0.98]">
              Кабинет <span className="italic text-[#C9A46B]">{barberName}</span>
            </h1>
            <p className="font-mono text-[11px] text-[#8E867B]">{barberEmail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {barberSlug ? (
              <Link
                href={`/barbers/${barberSlug}`}
                className="border border-[#C9A46B]/50 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]"
              >
                Моя страница →
              </Link>
            ) : null}
            <LogoutButton />
          </div>
        </header>

        <nav
          aria-label="Разделы кабинета мастера"
          className="flex flex-wrap gap-2 border-b border-white/10 pb-4"
        >
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors",
                  active
                    ? "bg-[#C9A46B] font-semibold text-[#050505]"
                    : "border border-white/12 bg-[#0B0A09] text-[#EDE6D6]/80 hover:border-[#C9A46B]/60",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {tab === "bookings" ? <BarberBookingsTab /> : null}
        {tab === "schedule" ? <BarberScheduleTab /> : null}
        {tab === "profile" ? <BarberProfileTab /> : null}
        {tab === "stats" ? <BarberStatsTab /> : null}
      </div>
    </div>
  );
}
