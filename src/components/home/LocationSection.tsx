import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone, Send } from "lucide-react";
import { TashkentMap } from "@/components/home/TashkentMap";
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
                Ждём на <span className="italic text-[#C9A46B]">Тараса Шевченко</span>.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-[#EDE6D6]/70">
                Камерное пространство в Мирабадском районе Ташкента.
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

          {/* Real interactive dark-styled Leaflet map of Tashkent */}
          <div className="lg:col-span-7">
            <div className="reticle-frame relative flex h-full min-h-[460px] flex-col justify-between overflow-hidden border border-white/12 bg-[#0D0B09]">
              <span className="reticle-corner reticle-tl" />
              <span className="reticle-corner reticle-tr" />
              <span className="reticle-corner reticle-bl" />
              <span className="reticle-corner reticle-br" />

              {/* Real map canvas */}
              <div className="absolute inset-0">
                <TashkentMap />
              </div>

              {/* Top telemetry badges */}
              <div className="pointer-events-none relative z-10 flex items-center justify-between p-4 font-mono text-[10px] tracking-[0.2em] uppercase text-[#EDE6D6]/80 sm:p-6">
                <span className="border border-white/15 bg-black/70 px-3 py-1 backdrop-blur-md">
                  {SHOP_INFO.coordinates}
                </span>
                <span className="border border-[#C9A46B]/35 bg-black/70 px-3 py-1 text-[#C9A46B] backdrop-blur-md">
                  Мирабад · Центр
                </span>
              </div>

              {/* Bottom action card */}
              <div className="relative z-10 m-4 mt-auto flex flex-col justify-between gap-4 border border-white/15 bg-black/80 p-5 backdrop-blur-xl sm:m-6 sm:flex-row sm:items-center">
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
