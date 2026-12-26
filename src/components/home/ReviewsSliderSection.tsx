"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReviewItem } from "@/lib/types";

interface ReviewsSliderSectionProps {
  reviews: ReviewItem[];
}

export function ReviewsSliderSection({ reviews }: ReviewsSliderSectionProps) {
  const [index, setIndex] = useState(0);
  if (reviews.length === 0) return null;
  const current = reviews[index % reviews.length];

  const prev = () => setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIndex((i) => (i + 1) % reviews.length);

  return (
    <section
      aria-label="Отзывы клиентов"
      className="relative border-b border-white/10 bg-[#050505] py-24 text-[#EDE6D6] sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-3">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
              ■ III — ГОЛОСА ГОСТЕЙ
            </p>
            <h2 className="font-serif text-[clamp(2.2rem,4.4vw,4rem)] font-light leading-[0.98]">
              Слово тех, кто <span className="italic text-[#C9A46B]">возвращается</span>.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs tracking-[0.2em] text-[#8E867B] sm:inline">
              {String((index % reviews.length) + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="Предыдущий отзыв"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/15 bg-white/[0.02] text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Следующий отзыв"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/15 bg-white/[0.02] text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative min-h-[280px]">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={current.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-10 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-9 space-y-6">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: current.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-[#C9A46B] text-[#C9A46B]"
                    />
                  ))}
                  <span className="ml-3 font-mono text-[10px] tracking-[0.2em] uppercase text-[#8E867B]">
                    {current.serviceName} · {current.dateLabel}
                  </span>
                </div>

                <p className="font-serif text-[clamp(1.7rem,3.4vw,3.1rem)] font-light leading-[1.2] tracking-[-0.015em] text-[#EDE6D6]">
                  «{current.comment}»
                </p>
              </div>

              <footer className="lg:col-span-3 flex flex-col items-start gap-2 border-l border-[#C9A46B]/40 pl-5 lg:justify-self-end">
                <cite className="not-italic font-serif text-2xl font-light text-[#EDE6D6]">
                  {current.clientName}
                </cite>
                <Link
                  href={`/barbers/${current.barberSlug}`}
                  className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A46B] underline-offset-4 hover:underline"
                >
                  Мастер: {current.barberName} →
                </Link>
              </footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
