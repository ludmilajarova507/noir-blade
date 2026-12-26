"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Loader2, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminReview } from "./types";

export function ReviewsTab() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<"all" | "published" | "hidden">("all");
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/reviews", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const rows: AdminReview[] = data.reviews ?? [];
        setReviews(rows);
        const drafts: Record<string, string> = {};
        rows.forEach((r) => {
          drafts[r.id] = r.adminReply ?? "";
        });
        setReplyDrafts(drafts);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateReview = async (
    id: string,
    patch: { isPublished?: boolean; adminReply?: string | null },
  ) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        setReviews((prev) => prev.map((r) => (r.id === id ? data.review : r)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const deleteReview = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setSavingId(null);
    }
  };

  const filtered = reviews.filter((r) => {
    if (filter === "published") return r.isPublished;
    if (filter === "hidden") return !r.isPublished;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/12 bg-[#0B0A09] p-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `Все (${reviews.length})`],
              ["published", `На сайте (${reviews.filter((r) => r.isPublished).length})`],
              ["hidden", `Скрытые (${reviews.filter((r) => !r.isPublished).length})`],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={cn(
                "px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase",
                filter === val
                  ? "bg-[#C9A46B] font-semibold text-[#050505]"
                  : "border border-white/12 text-[#EDE6D6]/80 hover:border-[#C9A46B]",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
          <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка отзывов...
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => (
            <article
              key={rev.id}
              className={cn(
                "space-y-4 border bg-[#0B0A09] p-6",
                rev.isPublished ? "border-white/12" : "border-[#B83227]/40 opacity-85",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#C9A46B] text-[#C9A46B]" />
                    ))}
                  </div>
                  <span className="font-serif text-xl text-[#EDE6D6]">{rev.clientName}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E867B]">
                    {rev.barber.name} · {rev.serviceName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={savingId === rev.id}
                    onClick={() => updateReview(rev.id, { isPublished: !rev.isPublished })}
                    className={cn(
                      "inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors",
                      rev.isPublished
                        ? "border-[#C9A46B]/50 text-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]"
                        : "border-white/20 text-[#EDE6D6] hover:border-[#C9A46B]",
                    )}
                  >
                    {rev.isPublished ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> На сайте
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Скрыт
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingId === rev.id}
                    onClick={() => deleteReview(rev.id)}
                    aria-label="Удалить отзыв"
                    className="inline-flex h-8 w-8 items-center justify-center border border-white/15 text-[#8E867B] hover:border-[#B83227] hover:text-[#B83227]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#EDE6D6]/85">{rev.comment}</p>

              <div className="flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-end">
                <label className="flex-1 space-y-1">
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#8E867B]">
                    Ответ администратора
                  </span>
                  <input
                    type="text"
                    value={replyDrafts[rev.id] ?? ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    placeholder="Напишите публичный ответ от имени ателье..."
                    className="w-full border border-white/15 bg-black/55 px-3.5 py-2 text-xs text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
                  />
                </label>
                <button
                  type="button"
                  disabled={savingId === rev.id}
                  onClick={() =>
                    updateReview(rev.id, { adminReply: replyDrafts[rev.id] ?? "" })
                  }
                  className="inline-flex items-center justify-center gap-1.5 bg-[#C9A46B] px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
                >
                  <Check className="h-3.5 w-3.5" /> Сохранить
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
