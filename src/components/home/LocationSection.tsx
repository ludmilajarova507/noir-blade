import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone, Send } from "lucide-react";
import { SHOP_INFO } from "@/lib/mock-data";

export function LocationSection() {
  return (
    <section className="relative bg-[#080706] py-24 text-[#EDE6D6] sm:py-32">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between space-y-10 lg:col-span-5">
            <div className="space-y-4">
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
                ■ IV — АТЕЛЬЕ И КОНТАКТЫ
              </p>
              <h2 className="font-serif text-[clamp(2.3rem,4.4vw,4.1rem)] font-light leading-[0.98]">
                Ждём на <span className="italic text-[#C9A46B]">Малой Бронной</span>.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#EDE6D6]/70">
                Камерное пространство в пяти минутах от Патриарших прудов.
                Гостевой эспрессо, тихая акустика и строгое соблюдение времени.
              </p>
            </div>

            <div className="space-y-5 border-t border-white/10 pt-8 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A46B]" />
                <div>
                  <p className="text-[#EDE6D6]">{SHOP_INFO.address}</p>
                  <p className="text-xs text-[#8E867B]">{SHOP_INFO.metro}</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A46B]" />
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#EDE6D6]">
                  {SHOP_INFO.hours}
                </p>
              </div>
              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A46B]" />
                <a
                  href={SHOP_INFO.phoneHref}
                  className="font-mono text-sm text-[#EDE6D6] transition-colors hover:text-[#C9A46B]"
                >
                  {SHOP_INFO.phone}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 bg-[#C9A46B] px-6 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#050505] transition-colors hover:bg-[#EDE6D6]"
              >
                Записаться онлайн
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href={SHOP_INFO.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-white/15 px-5 py-3.5 font-mono text-[11px] tracking-[0.16em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram-бот
              </a>
            </div>
          </div>

          {/* Stylized dark architectural map card */}
          <div className="lg:col-span-7">
            <div className="reticle-frame relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden border border-white/12 bg-[#0D0B09] p-6 sm:p-8">
              <span className="reticle-corner reticle-tl" />
              <span className="reticle-corner reticle-tr" />
              <span className="reticle-corner reticle-bl" />
              <span className="reticle-corner reticle-br" />

              {/* Architectural grid background */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(237,230,214,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(237,230,214,0.12) 1px, transparent 1px)",
                  backgroundSize: "52px 52px",
                }}
              />
              {/* Subtle street vector lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 480"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
                fill="none"
              >
                <path d="M-20 340 L260 220 L540 280 L820 120" stroke="#C9A46B" strokeOpacity="0.45" strokeWidth="2" />
                <path d="M120 -20 L260 220 L380 500" stroke="#EDE6D6" strokeOpacity="0.2" strokeWidth="1.5" />
                <path d="M440 -20 L540 280 L610 500" stroke="#EDE6D6" strokeOpacity="0.16" strokeWidth="1" />
                <circle cx="400" cy="248" r="78" stroke="#C9A46B" strokeOpacity="0.2" strokeDasharray="4 6" />
                <circle cx="400" cy="248" r="34" stroke="#C9A46B" strokeOpacity="0.45" />
                <circle cx="400" cy="248" r="6" fill="#C9A46B" />
              </svg>

              <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-[#EDE6D6]/70">
                <span className="border border-white/15 bg-black/60 px-3 py-1 backdrop-blur-md">
                  {SHOP_INFO.coordinates}
                </span>
                <span className="border border-[#C9A46B]/30 bg-black/60 px-3 py-1 text-[#C9A46B] backdrop-blur-md">
                  Патриаршие пруды
                </span>
              </div>

              <div className="relative z-10 mt-auto flex flex-col justify-between gap-4 border border-white/12 bg-black/75 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
                <div>
                  <p className="font-serif text-2xl font-light text-[#EDE6D6]">
                    NOIR &amp; BLADE · Главный вход
                  </p>
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#8E867B]">
                    {SHOP_INFO.address} · Парковка у дома
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={SHOP_INFO.yandexMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
                  >
                    Яндекс Карты <ArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href={SHOP_INFO.twoGisUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
                  >
                    2ГИС <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
