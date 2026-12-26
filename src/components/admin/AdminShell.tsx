"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  Loader2,
  MessageSquareQuote,
  Scissors,
  Users,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { cn } from "@/lib/utils";
import { AnalyticsTab } from "./AnalyticsTab";
import { BookingsTab } from "./BookingsTab";
import { BarbersTab } from "./BarbersTab";
import { ServicesTab } from "./ServicesTab";
import { ScheduleTab } from "./ScheduleTab";
import { ReviewsTab } from "./ReviewsTab";
import type { AdminBarber, AdminService } from "./types";

type TabId =
  | "analytics"
  | "bookings"
  | "barbers"
  | "services"
  | "schedule"
  | "reviews";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "analytics", label: "Аналитика", icon: BarChart3 },
  { id: "bookings", label: "Записи", icon: ClipboardList },
  { id: "barbers", label: "Мастера", icon: Users },
  { id: "services", label: "Услуги", icon: Scissors },
  { id: "schedule", label: "Расписание", icon: CalendarClock },
  { id: "reviews", label: "Отзывы", icon: MessageSquareQuote },
];

export function AdminShell({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const [tab, setTab] = useState<TabId>("analytics");
  const [barbers, setBarbers] = useState<AdminBarber[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [loadingMeta, setLoadingMeta] = useState(true);

  const reloadMeta = useCallback(async () => {
    setLoadingMeta(true);
    try {
      const [bRes, sRes] = await Promise.all([
        fetch("/api/admin/barbers", { cache: "no-store" }),
        fetch("/api/admin/services", { cache: "no-store" }),
      ]);
      const [bJson, sJson] = await Promise.all([bRes.json(), sRes.json()]);
      setBarbers(bJson.barbers ?? []);
      setServices(sJson.services ?? []);
    } finally {
      setLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/barbers", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/services", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([bJson, sJson]) => {
        if (cancelled) return;
        setBarbers(bJson.barbers ?? []);
        setServices(sJson.services ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoadingMeta(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] pb-24 pt-28 text-[#EDE6D6] sm:pt-32">
      <div className="mx-auto max-w-[1440px] space-y-8 px-5 sm:px-8 lg:px-12">
        <header className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ ADMIN PANEL · ТАШКЕНТ
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4.2rem)] font-light leading-[0.98]">
              Управление <span className="italic text-[#C9A46B]">ателье</span>
            </h1>
            <p className="font-mono text-[11px] text-[#8E867B]">
              {adminName} · {adminEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="border border-white/15 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
            >
              На сайт →
            </Link>
            <LogoutButton />
          </div>
        </header>

        {/* Tab rail */}
        <nav
          aria-label="Разделы админ-панели"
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

        {loadingMeta ? (
          <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-20 font-mono text-xs uppercase tracking-[0.2em] text-[#8E867B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка данных...
          </div>
        ) : (
          <>
            {tab === "analytics" ? <AnalyticsTab barbers={barbers} /> : null}
            {tab === "bookings" ? (
              <BookingsTab barbers={barbers} services={services} />
            ) : null}
            {tab === "barbers" ? (
              <BarbersTab barbers={barbers} onReload={reloadMeta} />
            ) : null}
            {tab === "services" ? (
              <ServicesTab
                services={services}
                barbers={barbers}
                onReload={reloadMeta}
              />
            ) : null}
            {tab === "schedule" ? <ScheduleTab barbers={barbers} /> : null}
            {tab === "reviews" ? <ReviewsTab /> : null}
          </>
        )}
      </div>
    </div>
  );
}
