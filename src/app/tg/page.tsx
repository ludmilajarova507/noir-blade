import { Suspense } from "react";
import { MiniAppShell } from "@/components/tg/MiniAppShell";

export const dynamic = "force-dynamic";

export default function TelegramMiniAppPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050505] font-mono text-xs uppercase text-[#8E867B]">
          Загрузка Mini App...
        </div>
      }
    >
      <MiniAppShell />
    </Suspense>
  );
}
