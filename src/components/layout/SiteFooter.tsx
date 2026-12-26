import Link from "next/link";
import { ArrowUpRight, Send } from "lucide-react";
import { SHOP_INFO } from "@/lib/mock-data";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050505] text-[#EDE6D6]">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-20 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#C9A46B]">
              ■ АТЕЛЬЕ · {SHOP_INFO.coordinates}
            </p>
            <p className="max-w-sm font-serif text-3xl font-light leading-[1.12] text-[#EDE6D6]">
              Тишина, точная геометрия и{" "}
              <span className="italic text-[#C9A46B]">уважение</span> к мужскому времени.
            </p>
            <a
              href={SHOP_INFO.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase text-[#EDE6D6] transition-colors hover:border-[#C9A46B] hover:text-[#C9A46B]"
            >
              <Send className="h-3.5 w-3.5" />
              @{SHOP_INFO.telegramUsername}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8E867B]">
              Навигация
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EDE6D6]/80">
              <li><Link href="/" className="hover:text-[#C9A46B] transition-colors">Главная</Link></li>
              <li><Link href="/services" className="hover:text-[#C9A46B] transition-colors">Услуги и цены</Link></li>
              <li><Link href="/barbers" className="hover:text-[#C9A46B] transition-colors">Мастера</Link></li>
              <li><Link href="/booking" className="hover:text-[#C9A46B] transition-colors">Онлайн-запись</Link></li>
              <li><Link href="/about" className="hover:text-[#C9A46B] transition-colors">О нас</Link></li>
              <li><Link href="/contacts" className="hover:text-[#C9A46B] transition-colors">Контакты</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8E867B]">
              Контакты
            </h3>
            <div className="space-y-2.5 text-sm text-[#EDE6D6]/80">
              <p>{SHOP_INFO.address}</p>
              <p className="text-[#8E867B]">{SHOP_INFO.metro}</p>
              <p className="pt-1">
                <a href={SHOP_INFO.phoneHref} className="font-mono text-[#EDE6D6] hover:text-[#C9A46B] transition-colors">
                  {SHOP_INFO.phone}
                </a>
              </p>
              <p className="font-mono text-xs text-[#8E867B]">{SHOP_INFO.hours}</p>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#8E867B]">
              Экосистема
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EDE6D6]/80">
              <li>
                <Link href="/tg" className="inline-flex items-center gap-1.5 hover:text-[#C9A46B] transition-colors">
                  Telegram Mini App <ArrowUpRight className="h-3.5 w-3.5 text-[#8E867B]" />
                </Link>
              </li>
              <li>
                <Link href="/barber" className="inline-flex items-center gap-1.5 hover:text-[#C9A46B] transition-colors">
                  Кабинет мастера <ArrowUpRight className="h-3.5 w-3.5 text-[#8E867B]" />
                </Link>
              </li>
              <li>
                <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-[#C9A46B] transition-colors">
                  Админ-панель <ArrowUpRight className="h-3.5 w-3.5 text-[#8E867B]" />
                </Link>
              </li>
              <li>
                <Link href="/login" className="inline-flex items-center gap-1.5 hover:text-[#C9A46B] transition-colors">
                  Вход для команды <ArrowUpRight className="h-3.5 w-3.5 text-[#8E867B]" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 font-mono text-[10px] tracking-[0.18em] uppercase text-[#8E867B] sm:flex-row sm:items-center">
          <span>© 2026 NOIR &amp; BLADE. Все права защищены.</span>
          <span>EST. 2019 · TASHKENT · CHAIRS 01—04</span>
        </div>
      </div>

      {/* Sedrus-inspired monumental debossed display wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden pt-2 text-center leading-[0.8]"
      >
        <span className="block whitespace-nowrap font-serif text-[17vw] font-normal tracking-[-0.04em] text-[#EDE6D6]/[0.045]">
          NOIR &amp; BLADE
        </span>
      </div>
    </footer>
  );
}
