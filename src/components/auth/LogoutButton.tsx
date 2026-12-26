"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] transition-colors hover:border-[#B83227] hover:text-[#EDE6D6]"
    >
      <LogOut className="h-3.5 w-3.5" /> Выйти
    </button>
  );
}
