"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { cn, formatDuration, formatPrice } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  type AdminBarber,
  type AdminService,
} from "./types";

interface ServiceFormState {
  id?: string;
  name: string;
  slug: string;
  indexLabel: string;
  category: AdminService["category"];
  description: string;
  durationMinutes: number;
  priceRub: number;
  imageUrl: string;
  includedText: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  barberIds: string[];
}

export function ServicesTab({
  services,
  barbers,
  onReload,
}: {
  services: AdminService[];
  barbers: AdminBarber[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<ServiceFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setError(null);
    setForm({
      name: "",
      slug: "",
      indexLabel: String(services.length + 1).padStart(2, "0"),
      category: "HAIRCUTS",
      description: "",
      durationMinutes: 60,
      priceRub: 250000,
      imageUrl: "/images/lookbook-3.jpg",
      includedText: "Консультация\nМытьё головы\nФинальная укладка",
      isFeatured: false,
      isActive: true,
      sortOrder: services.length + 1,
      barberIds: barbers.map((b) => b.id),
    });
  };

  const openEdit = (s: AdminService) => {
    setError(null);
    setForm({
      id: s.id,
      name: s.name,
      slug: s.slug,
      indexLabel: s.indexLabel,
      category: s.category,
      description: s.description,
      durationMinutes: s.durationMinutes,
      priceRub: s.priceRub,
      imageUrl: s.imageUrl,
      includedText: s.included.join("\n"),
      isFeatured: s.isFeatured,
      isActive: s.isActive,
      sortOrder: s.sortOrder,
      barberIds: s.barberServices.map((bs) => bs.barberId),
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
      indexLabel: form.indexLabel,
      category: form.category,
      description: form.description,
      durationMinutes: Number(form.durationMinutes),
      priceRub: Number(form.priceRub),
      imageUrl: form.imageUrl,
      included: form.includedText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      sortOrder: Number(form.sortOrder),
      barberIds: form.barberIds,
    };
    try {
      const url = form.id ? `/api/admin/services/${form.id}` : "/api/admin/services";
      const res = await fetch(url, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка сохранения услуги");
        return;
      }
      setForm(null);
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    await onReload();
  };

  const toggleBarber = (barberId: string) => {
    if (!form) return;
    const exists = form.barberIds.includes(barberId);
    setForm({
      ...form,
      barberIds: exists
        ? form.barberIds.filter((id) => id !== barberId)
        : [...form.barberIds, barberId],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border border-white/12 bg-[#0B0A09] p-5">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B]">
          Всего услуг: {services.length} · Цены в сумах (UZS)
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#C9A46B] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
        >
          <Plus className="h-3.5 w-3.5" /> Добавить услугу
        </button>
      </div>

      <div className="overflow-x-auto border border-white/12 bg-[#0B0A09]">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E867B]">
              <th className="p-4">Услуга</th>
              <th className="p-4">Категория</th>
              <th className="p-4">Длит.</th>
              <th className="p-4">Цена</th>
              <th className="p-4">Мастера</th>
              <th className="p-4 text-right">Действия</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr
                key={s.id}
                className={cn(
                  "border-b border-white/5 hover:bg-white/[0.02]",
                  !s.isActive && "opacity-55",
                )}
              >
                <td className="p-4">
                  <span className="text-[#EDE6D6]">{s.name}</span>
                  <span className="block font-mono text-[10px] text-[#8E867B]">
                    /{s.slug} {s.isFeatured ? "· ★ Главная" : ""}
                  </span>
                </td>
                <td className="p-4 font-mono text-[10px] uppercase text-[#C9A46B]">
                  {CATEGORY_LABELS[s.category]}
                </td>
                <td className="p-4 font-mono text-[#EDE6D6]">
                  {formatDuration(s.durationMinutes)}
                </td>
                <td className="p-4 font-mono text-[#C9A46B]">
                  {formatPrice(s.priceRub)}
                </td>
                <td className="p-4 text-[#8E867B]">
                  {s.barberServices.length} из {barbers.length}
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase text-[#EDE6D6] hover:border-[#C9A46B]"
                    >
                      <Pencil className="h-3 w-3" /> Изм.
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id)}
                      className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase text-[#8E867B] hover:border-[#B83227] hover:text-[#B83227]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form ? (
        <div className="fixed inset-0 z-[90] overflow-y-auto bg-black/85 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="mx-auto my-8 w-full max-w-2xl space-y-4 border border-white/15 bg-[#0B0A09] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-3xl font-light text-[#EDE6D6]">
                {form.id ? "Редактировать услугу" : "Новая услуга"}
              </h3>
              <button
                type="button"
                onClick={() => setForm(null)}
                className="text-[#8E867B] hover:text-[#EDE6D6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Название услуги"
                className="border border-white/15 bg-black/60 px-3 py-2 text-sm text-[#EDE6D6]"
              />
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="slug-uslugi"
                className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-sm text-[#EDE6D6]"
              />
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as AdminService["category"],
                  })
                }
                className="border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({ ...form, durationMinutes: Number(e.target.value) })
                  }
                  placeholder="Мин"
                  className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
                />
                <input
                  type="number"
                  required
                  value={form.priceRub}
                  onChange={(e) =>
                    setForm({ ...form, priceRub: Number(e.target.value) })
                  }
                  placeholder="Цена, сум"
                  className="border border-white/15 bg-black/60 px-3 py-2 font-mono text-xs text-[#EDE6D6]"
                />
              </div>
            </div>

            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Описание услуги"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />

            <textarea
              rows={3}
              value={form.includedText}
              onChange={(e) => setForm({ ...form, includedText: e.target.value })}
              placeholder="Что входит (каждый пункт с новой строки)"
              className="w-full border border-white/15 bg-black/60 px-3 py-2 text-xs text-[#EDE6D6]"
            />

            <div className="space-y-2 border-t border-white/10 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A46B]">
                Привязка к мастерам
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {barbers.map((b) => (
                  <label
                    key={b.id}
                    className="flex cursor-pointer items-center gap-2 border border-white/10 bg-black/40 px-3 py-2 text-xs text-[#EDE6D6]"
                  >
                    <input
                      type="checkbox"
                      checked={form.barberIds.includes(b.id)}
                      onChange={() => toggleBarber(b.id)}
                      className="h-4 w-4 accent-[#C9A46B]"
                    />
                    {b.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-[#EDE6D6]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A46B]"
                />
                На главной (01–06)
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="h-4 w-4 accent-[#C9A46B]"
                />
                Активна
              </label>
            </div>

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
