"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { PortfolioItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PortfolioLightboxProps {
  items: PortfolioItem[];
  barberName: string;
}

export function PortfolioLightbox({ items, barberName }: PortfolioLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current = items[activeIndex] ?? items[0];

  const goPrev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const goNext = () => setActiveIndex((i) => (i + 1) % items.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") setActiveIndex((i) => (i - 1 + items.length) % items.length);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i + 1) % items.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, items.length]);

  if (!current) return null;

  return (
    <div className="space-y-5">
      {/* Main interactive stage */}
      <div className="reticle-frame relative overflow-hidden border border-white/12 bg-[#0B0A09]">
        <span className="reticle-corner reticle-tl" />
        <span className="reticle-corner reticle-tr" />
        <span className="reticle-corner reticle-bl" />
        <span className="reticle-corner reticle-br" />

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-black sm:aspect-[16/9]">
          <AnimatePresence mode="wait">
            <motion.img
              key={current.id}
              src={current.imageUrl}
              alt={`${current.title} — ${barberName}`}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setLightboxOpen(true)}
              className="h-full w-full cursor-zoom-in object-cover"
            />
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Открыть фото в полноэкранном режиме"
            className="absolute right-4 top-4 inline-flex items-center gap-2 border border-white/20 bg-black/65 px-3 py-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] backdrop-blur-md transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
          >
            <Expand className="h-3.5 w-3.5" />
            Lightbox
          </button>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B]">
                {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {current.serviceTag}
              </p>
              <h3 className="mt-1 font-serif text-3xl font-light text-[#EDE6D6]">
                {current.title}
              </h3>
              <p className="mt-1 max-w-xl text-xs text-[#EDE6D6]/75">
                {current.caption}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Предыдущая работа"
                className="inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-black/65 text-[#EDE6D6] backdrop-blur-md transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Следующая работа"
                className="inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-black/65 text-[#EDE6D6] backdrop-blur-md transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Thumbnail strip */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "group relative overflow-hidden border text-left transition-all",
                active
                  ? "border-[#C9A46B]"
                  : "border-white/10 opacity-65 hover:border-white/30 hover:opacity-100",
              )}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="bg-[#0B0A09] px-2.5 py-2">
                <p className="truncate font-mono text-[9px] tracking-[0.14em] uppercase text-[#C9A46B]">
                  {item.serviceTag}
                </p>
                <p className="truncate text-xs text-[#EDE6D6]">{item.title}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Accessible Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Галерея работ мастера ${barberName}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-xl sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Закрыть просмотр"
              className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Предыдущее фото"
              className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center border border-white/20 bg-black/60 text-[#EDE6D6] hover:border-[#C9A46B] hover:text-[#C9A46B] sm:left-8"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Следующее фото"
              className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center border border-white/20 bg-black/60 text-[#EDE6D6] hover:border-[#C9A46B] hover:text-[#C9A46B] sm:right-8"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="flex max-h-[88vh] max-w-4xl flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={current.imageUrl}
                alt={current.title}
                className="max-h-[72vh] w-auto border border-white/15 object-contain"
              />
              <figcaption className="text-center">
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#C9A46B]">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {current.serviceTag}
                </p>
                <p className="mt-1 font-serif text-2xl font-light text-[#EDE6D6]">
                  {current.title}
                </p>
                <p className="mt-1 max-w-lg text-xs text-[#8E867B]">
                  {current.caption}
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
