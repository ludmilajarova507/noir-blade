"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminBarber } from "./types";

const PHOTO_PRESETS = [
  "/images/barber-artem.jpg",
  "/images/barber-marat.jpg",
  "/images/barber-ilya.jpg",
  "/images/barber-timur.jpg",
];

interface BarberFormState {
  id?: string;
  name: string;
  slug: string;
  chairNumber: string;
  grade: string;
  experienceYears: number;
  shortBio: string;
  fullBio: string;
  approach: string;
  specializationsText: string;
  photoUrl: string;
  telegramChatId: string;
  sortOrder: number;
  isActive: boolean;
  loginEmail: string;
  loginPassword: string;
  portfolioItems: AdminBarber["portfolioItems"];
}

function emptyForm(): BarberFormState {
  return {
    name: "",
    slug: "",
    chairNumber: "05",
    grade: "Топ-барбер",
    experienceYears: 5,
    shortBio: "",
    fullBio: "",
    approach: "",
    specializationsText: "Skin Fade, Классические стрижки",
    photoUrl: "/images/barber-artem.jpg",
    telegramChatId: "",
    sortOrder: 5,
    isActive: true,
    loginEmail: "",
    loginPassword: "",
    portfolioItems: [],
  };
}

export function BarbersTab({
  barbers,
  onReload,
}: {
  barbers: AdminBarber[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<BarberFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openEdit = (b: AdminBarber) => {
    setError(null);
    setForm({
      id: b.id,
      name: b.name,
      slug: b.slug,
      chairNumber: b.chairNumber,
      grade: b.grade,
      experienceYears: b.experienceYears,
      shortBio: b.shortBio,
      fullBio: b.fullBio,
      approach: b.approach,
      specializationsText: b.specializations.join(", "),
      photoUrl: b.photoUrl,
      telegramChatId: b.telegramChatId ?? "",
      sortOrder: b.sortOrder,
      isActive: b.isActive,
      loginEmail: b.user?.email ?? "",
      loginPassword: "",
      portfolioItems: b.portfolioItems.map((p) => ({
        imageUrl: p.imageUrl,
        title: p.title,
        serviceTag: p.serviceTag,
        caption: p.caption,
      })),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name,
      slug: form.slug,
      chairNumber: form.chairNumber,
      grade: form.grade,
      experienceYears: Number(form.experienceYears),
      shortBio: form.shortBio,
      fullBio: form.fullBio,
      approach: form.approach,
      specializations: form.specializationsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      photoUrl: form.photoUrl,
      telegramChatId: form.telegramChatId || null,
      sortOrder: Number(form.sortOrder),
      isActive: form.isActive,
      loginEmail: form.loginEmail || "",
      loginPassword: form.loginPassword || "",
      portfolioItems: form.portfolioItems,
    };

    try {
      const url = form.id ? `/api/admin/barbers/${form.id}` : "/api/admin/barbers";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка сохранения");
        return;
      }
      setForm(null);
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/barbers/${id}`, { method: "DELETE" });
    await onReload();
  };

  const movePortfolio = (idx: number, dir: -1 | 1) => {
    if (!form) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= form.portfolioItems.length) return;
    const copy = [...form.portfolioItems];
    const tmp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = tmp;
    setForm({ ...form, portfolioItems: copy });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border border-white/12 bg-[#0B0A09] p-5">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B]">
          Всего мастеров: {barbers.length}
        </p>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setForm(emptyForm());
          }}
          className="inline-flex items-center gap-2 bg-[#C9A46B] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
        >
          <Plus className="h-3.5 w-3.5" /> Добавить мастера
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {barbers.map((b) => (
          <article
            key={b.id}
            className={cn(
              "flex gap-4 border bg-[#0B0A09] p-5",
              b.isActive ? "border-white/12" : "border-[#B83227]/40 opacity-70",
            )}
          >
            <img
              src={b.photoUrl}
              alt={b.name}
              className="h-28 w-24 shrink-0 border border-white/10 object-cover object-top"
            />
            <div className="flex flex-1 flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                  <span className="text-[#C9A46B]">Кресло {b.chairNumber}</span>
                  <span className="text-[#8E867B]">#{b.sortOrder}</span>
                  {!b.isActive ? (
                    <span className="bg-[#B83227]/20 px-1.5 py-0.5 text-[#f29d96]">
                      Скрыт
                    </span>
                  ) : null}
                </div>
                <h3 className="font-serif text-2xl font-light text-[#EDE6D6]">{b.name}</h3>
                <p className="text-xs text-[#8E867B]">
                  {b.grade} · {b.experienceYears} лет · /{b.slug}
                </p>
                <p className="font-mono text-[10px] text-[#EDE6D6]/70">
                  Логин: {b.user?.email ?? "—"} · TG: {b.telegramChatId ?? "—"}
                </p>
                <p className="font-mono text-[10px] text-[#8E867B]">
                  Портфолио: {b.portfolioItems.length} · Записей: {b._count?.bookings ?? 0}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                >
                  <Pencil className="h-3 w-3" /> Редактировать
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase text-[#8E867B] hover:border-[#B83227] hover:text-[#B83227]"
                >
                  <Trash2 className="h-3 w-3" /> Архив
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {form ? (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="mx-auto my-8 w-full max-w-3xl space-y-5 border border-white/15 bg-[#0B0A09] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-serif text-3xl font-light text-[#EDE6D6]">
                {form.id ? `Редактирование: ${form.name}` : "Новый мастер"}
              </h3>
              <button
                type="button"
                onClick={() => setForm(null)}
                className="text-[#8E867B] hover:text-[#EDE6D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Имя и фамилия"
                className="border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-[#EDE6D6]"
              />
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="slug-mastera"
                className="border border-white/15 bg-black/60 px-3 py-2.5 font-mono text-sm text-[#EDE6D6]"
              />
              <input
                type="text"
                required
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                placeholder="Грейд (Топ-барбер)"
                className="border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-[#EDE6D6]"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={form.chairNumber}
                  onChange={(e) => setForm({ ...form, chairNumber: e.target.value })}
                  placeholder="Кресло"
                  className="border border-white/15 bg-black/60 px-3 py-2.5 font-mono text-xs text-[#EDE6D6]"
                />
                <input
                  type="number"
                  value={form.experienceYears}
                  onChange={(e) =>
                    setForm({ ...form, experienceYears: Number(e.target.value) })
                  }
                  placeholder="Стаж"
                  className="border border-white/15 bg-black/60 px-3 py-2.5 font-mono text-xs text-[#EDE6D6]"
                />
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  placeholder="Порядок"
                  className="border border-white/15 bg-black/60 px-3 py-2.5 font-mono text-xs text-[#EDE6D6]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <input
                  type="text"
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="/images/barber-artem.jpg"
                  className="w-full border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PHOTO_PRESETS.map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, photoUrl: p })}
                      className="border border-white/12 px-2 py-1 font-mono text-[9px] text-[#8E867B] hover:border-[#C9A46B]"
                    >
                      Фото {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={form.specializationsText}
                onChange={(e) =>
                  setForm({ ...form, specializationsText: e.target.value })
                }
                placeholder="Теги специализаций через запятую"
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              />
            </div>

            <textarea
              rows={2}
              required
              value={form.shortBio}
              onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
              placeholder="Краткое описание для карточки"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />
            <textarea
              rows={2}
              value={form.fullBio}
              onChange={(e) => setForm({ ...form, fullBio: e.target.value })}
              placeholder="Полная биография для /barbers/[slug]"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />
            <textarea
              rows={2}
              value={form.approach}
              onChange={(e) => setForm({ ...form, approach: e.target.value })}
              placeholder="Цитата / подход к работе"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />

            {/* Account & Telegram binding */}
            <div className="grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
              <input
                type="email"
                value={form.loginEmail}
                onChange={(e) => setForm({ ...form, loginEmail: e.target.value })}
                placeholder="Email входа ЛК"
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              />
              <input
                type="password"
                value={form.loginPassword}
                onChange={(e) => setForm({ ...form, loginPassword: e.target.value })}
                placeholder="Новый пароль (опц.)"
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              />
              <input
                type="text"
                value={form.telegramChatId}
                onChange={(e) => setForm({ ...form, telegramChatId: e.target.value })}
                placeholder="Telegram Chat ID"
                className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
              />
            </div>

            {/* Portfolio editor */}
            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A46B]">
                  Портфолио ({form.portfolioItems.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      portfolioItems: [
                        ...form.portfolioItems,
                        {
                          imageUrl: "/images/lookbook-1.jpg",
                          title: "Новая работа",
                          serviceTag: "Стрижка",
                          caption: "",
                        },
                      ],
                    })
                  }
                  className="border border-[#C9A46B]/50 px-3 py-1 font-mono text-[10px] uppercase text-[#C9A46B]"
                >
                  + Добавить фото
                </button>
              </div>
              {form.portfolioItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid items-center gap-2 border border-white/10 bg-black/40 p-2.5 sm:grid-cols-[1fr_1fr_1fr_auto]"
                >
                  <input
                    type="text"
                    value={item.imageUrl}
                    onChange={(e) => {
                      const copy = [...form.portfolioItems];
                      copy[idx] = { ...copy[idx], imageUrl: e.target.value };
                      setForm({ ...form, portfolioItems: copy });
                    }}
                    placeholder="/images/lookbook-1.jpg"
                    className="border border-white/10 bg-black px-2 py-1 font-mono text-[11px] text-[#EDE6D6]"
                  />
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const copy = [...form.portfolioItems];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setForm({ ...form, portfolioItems: copy });
                    }}
                    placeholder="Название"
                    className="border border-white/10 bg-black px-2 py-1 text-xs text-[#EDE6D6]"
                  />
                  <input
                    type="text"
                    value={item.serviceTag}
                    onChange={(e) => {
                      const copy = [...form.portfolioItems];
                      copy[idx] = { ...copy[idx], serviceTag: e.target.value };
                      setForm({ ...form, portfolioItems: copy });
                    }}
                    placeholder="Тег услуги"
                    className="border border-white/10 bg-black px-2 py-1 text-xs text-[#EDE6D6]"
                  />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => movePortfolio(idx, -1)}
                      className="border border-white/15 p-1 text-[#8E867B]"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePortfolio(idx, 1)}
                      className="border border-white/15 p-1 text-[#8E867B]"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          portfolioItems: form.portfolioItems.filter((_, i) => i !== idx),
                        })
                      }
                      className="border border-white/15 p-1 text-[#B83227]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#EDE6D6]">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-[#C9A46B]"
              />
              Активен (показывать на сайте и разрешать запись)
            </label>

            {error ? (
              <p className="border border-[#B83227]/60 bg-[#B83227]/15 px-3 py-2 text-xs">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="border border-white/15 px-5 py-2.5 font-mono text-[10px] uppercase text-[#EDE6D6]"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#C9A46B] px-6 py-2.5 font-mono text-[10px] font-semibold uppercase text-[#050505]"
              >
                {saving ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
