"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось выполнить вход");
        return;
      }
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reticle-frame w-full max-w-md border border-white/12 bg-[#0B0A09] p-8 sm:p-10">
      <span className="reticle-corner reticle-tl" />
      <span className="reticle-corner reticle-tr" />
      <span className="reticle-corner reticle-bl" />
      <span className="reticle-corner reticle-br" />

      <div className="mb-8 space-y-2">
        <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
          <KeyRound className="h-3.5 w-3.5" />
          NOIR &amp; BLADE · RBAC
        </p>
        <h1 className="font-serif text-4xl font-light text-[#EDE6D6]">
          Вход для команды
        </h1>
        <p className="text-xs leading-relaxed text-[#8E867B]">
          Администратор попадает в <span className="font-mono text-[#EDE6D6]">/admin</span>,
          мастер — в <span className="font-mono text-[#EDE6D6]">/barber</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
            Email
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="admin@noirblade.ru"
            className="w-full border border-white/15 bg-black/55 px-4 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B]">
            Пароль
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full border border-white/15 bg-black/55 px-4 py-3 text-sm text-[#EDE6D6] outline-none transition-colors focus:border-[#C9A46B]"
          />
        </label>

        {error ? (
          <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-3.5 py-2.5 text-xs text-[#EDE6D6]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 bg-[#C9A46B] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Проверка...
            </>
          ) : (
            <>
              Войти <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-7 space-y-2 border-t border-white/10 pt-5 text-[11px] text-[#8E867B]">
        <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#C9A46B]">
          Демо-доступы из seed:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail("admin@noirblade.ru");
              setPassword("Admin123!");
            }}
            className="border border-white/12 px-3 py-2 text-left font-mono text-[10px] text-[#EDE6D6]/85 transition-colors hover:border-[#C9A46B]"
          >
            ADMIN
            <span className="block text-[9px] text-[#8E867B]">admin@noirblade.ru</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail("artem@noirblade.ru");
              setPassword("Barber123!");
            }}
            className="border border-white/12 px-3 py-2 text-left font-mono text-[10px] text-[#EDE6D6]/85 transition-colors hover:border-[#C9A46B]"
          >
            BARBER
            <span className="block text-[9px] text-[#8E867B]">artem@noirblade.ru</span>
          </button>
        </div>
      </div>
    </div>
  );
}
