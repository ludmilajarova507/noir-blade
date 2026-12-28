"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { BarberPortfolioItem, BarberProfileData } from "./types";

export function BarberProfileTab() {
  const [slug, setSlug] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [fullBio, setFullBio] = useState("");
  const [approach, setApproach] = useState("");
  const [specializationsText, setSpecializationsText] = useState("");
  const [portfolioItems, setPortfolioItems] = useState<BarberPortfolioItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/barber/profile", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !data.profile) return;
        const p: BarberProfileData = data.profile;
        setSlug(p.slug);
        setShortBio(p.shortBio);
        setFullBio(p.fullBio);
        setApproach(p.approach);
        setSpecializationsText(p.specializations.join(", "));
        setPortfolioItems(
          p.portfolioItems.map((i) => ({
            imageUrl: i.imageUrl,
            title: i.title,
            serviceTag: i.serviceTag,
            caption: i.caption,
          })),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/barber/portfolio/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось загрузить фото");
        return;
      }
      setPortfolioItems((prev) => [
        ...prev,
        {
          imageUrl: data.imageUrl,
          title: "Новая работа",
          serviceTag: "Стрижка",
          caption: "",
        },
      ]);
      setMessage("Фото загружено — не забудьте нажать «Сохранить профиль и портфолио».");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= portfolioItems.length) return;
    const copy = [...portfolioItems];
    const tmp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setPortfolioItems(copy);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/barber/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shortBio,
          fullBio,
          approach,
          specializations: specializationsText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          portfolioItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка сохранения");
        return;
      }
      setMessage("Профиль и порядок фото портфолио обновлены на сайте.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 border border-white/12 bg-[#0B0A09] py-16 font-mono text-xs uppercase tracking-[0.18em] text-[#8E867B]">
        <Loader2 className="h-4 w-4 animate-spin text-[#C9A46B]" /> Загрузка профиля...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <section className="space-y-5 border border-white/12 bg-[#0B0A09] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
            ■ Описание и специализации
          </h2>
          {slug ? (
            <Link
              href={`/barbers/${slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6]/80 hover:text-[#C9A46B]"
            >
              Открыть /barbers/{slug} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-[#8E867B]">
            Краткое описание (карточка)
          </span>
          <textarea
            rows={2}
            required
            value={shortBio}
            onChange={(e) => setShortBio(e.target.value)}
            className="w-full border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-[#8E867B]">
            Подробная биография
          </span>
          <textarea
            rows={3}
            required
            value={fullBio}
            onChange={(e) => setFullBio(e.target.value)}
            className="w-full border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-[#8E867B]">
            Подход к работе (цитата)
          </span>
          <textarea
            rows={2}
            required
            value={approach}
            onChange={(e) => setApproach(e.target.value)}
            className="w-full border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-[#8E867B]">
            Теги специализаций (через запятую)
          </span>
          <input
            type="text"
            value={specializationsText}
            onChange={(e) => setSpecializationsText(e.target.value)}
            className="w-full border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-[#EDE6D6] outline-none focus:border-[#C9A46B]"
          />
        </label>
      </section>

      <section className="space-y-5 border border-white/12 bg-[#0B0A09] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
            ■ Портфолио ({portfolioItems.length}) — слайдер на /barbers/{slug}
          </h2>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#C9A46B]/60 px-3.5 py-2 font-mono text-[10px] uppercase text-[#C9A46B] hover:bg-[#C9A46B] hover:text-[#050505]">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Загрузка..." : "Загрузить фото"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
              />
            </label>
            <button
              type="button"
              onClick={() =>
                setPortfolioItems((prev) => [
                  ...prev,
                  {
                    imageUrl: "/images/lookbook-1.jpg",
                    title: "Новая работа",
                    serviceTag: "Стрижка",
                    caption: "",
                  },
                ])
              }
              className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 font-mono text-[10px] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
            >
              <Plus className="h-3.5 w-3.5" /> По ссылке
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {portfolioItems.map((item, idx) => (
            <div
              key={idx}
              className="grid items-center gap-3 border border-white/10 bg-black/40 p-3 sm:grid-cols-[72px_1fr_auto]"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-20 w-[72px] border border-white/10 object-cover"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const copy = [...portfolioItems];
                    copy[idx] = { ...copy[idx], title: e.target.value };
                    setPortfolioItems(copy);
                  }}
                  placeholder="Название работы"
                  className="border border-white/10 bg-black px-2.5 py-1.5 text-xs text-[#EDE6D6]"
                />
                <input
                  type="text"
                  value={item.serviceTag}
                  onChange={(e) => {
                    const copy = [...portfolioItems];
                    copy[idx] = { ...copy[idx], serviceTag: e.target.value };
                    setPortfolioItems(copy);
                  }}
                  placeholder="Тег услуги"
                  className="border border-white/10 bg-black px-2.5 py-1.5 text-xs text-[#EDE6D6]"
                />
                <input
                  type="text"
                  value={item.imageUrl}
                  onChange={(e) => {
                    const copy = [...portfolioItems];
                    copy[idx] = { ...copy[idx], imageUrl: e.target.value };
                    setPortfolioItems(copy);
                  }}
                  placeholder="/images/... или /uploads/..."
                  className="border border-white/10 bg-black px-2.5 py-1.5 font-mono text-[11px] text-[#8E867B]"
                />
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => {
                    const copy = [...portfolioItems];
                    copy[idx] = { ...copy[idx], caption: e.target.value };
                    setPortfolioItems(copy);
                  }}
                  placeholder="Подпись для Lightbox"
                  className="border border-white/10 bg-black px-2.5 py-1.5 text-xs text-[#EDE6D6]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => moveItem(idx, -1)}
                  className="border border-white/15 p-1.5 text-[#8E867B] hover:text-[#EDE6D6]"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, 1)}
                  className="border border-white/15 p-1.5 text-[#8E867B] hover:text-[#EDE6D6]"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPortfolioItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="border border-white/15 p-1.5 text-[#B83227]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {message ? (
        <p className="border border-[#C9A46B]/40 bg-[#C9A46B]/10 px-4 py-3 text-xs text-[#C9A46B]">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-4 py-3 text-xs">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-[#C9A46B] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] hover:bg-[#EDE6D6] disabled:opacity-50"
      >
        <Check className="h-4 w-4" />
        {saving ? "Сохранение..." : "Сохранить профиль и портфолио"}
      </button>
    </form>
  );
}
