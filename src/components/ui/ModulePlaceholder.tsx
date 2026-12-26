import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface ModulePlaceholderProps {
  badge: string;
  title: string;
  description: string;
  stepLabel: string;
}

export function ModulePlaceholder({
  badge,
  title,
  description,
  stepLabel,
}: ModulePlaceholderProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-5 pt-24 pb-20 text-[#EDE6D6]">
      <div className="reticle-frame w-full max-w-xl border border-white/12 bg-[#0B0A09] p-8 sm:p-12 space-y-6">
        <span className="reticle-corner reticle-tl" />
        <span className="reticle-corner reticle-tr" />
        <span className="reticle-corner reticle-bl" />
        <span className="reticle-corner reticle-br" />

        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="text-[#C9A46B]">{badge}</span>
          <span className="border border-white/15 px-2.5 py-1 text-[#8E867B]">
            {stepLabel}
          </span>
        </div>

        <h1 className="font-serif text-4xl font-light sm:text-5xl">{title}</h1>
        <p className="text-sm leading-relaxed text-[#EDE6D6]/75">{description}</p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#EDE6D6] hover:border-[#C9A46B] hover:text-[#C9A46B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> На главную
          </Link>
          <Link
            href="/booking"
            className="inline-flex items-center bg-[#C9A46B] px-5 py-3 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase text-[#050505] hover:bg-[#EDE6D6]"
          >
            Онлайн-запись →
          </Link>
        </div>
      </div>
    </div>
  );
}
