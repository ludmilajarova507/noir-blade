# SPEC — Техническая спецификация NOIR & BLADE

## 1. Технологический стек
- **Фронтенд и API:** Next.js 16 (App Router, сборка с `--webpack` из-за кириллицы в пути), React 19, TypeScript 5, Tailwind CSS v4.
- **Визуализация и анимации:** `three` (кастомный GLSL-шейдер обсидиана и латуни в Hero), `gsap` + `ScrollTrigger` (scroll-анимация манифеста), `motion` (`motion/react` для интерактивных переходов, `layoutId` фильтров, Lightbox и слайдеров), `lucide-react`.
- **Шрифты (офлайн-пакеты):** `@fontsource/cormorant-garamond`, `@fontsource/manrope`, `@fontsource/jetbrains-mono` (без сетевой зависимости от Google Fonts при сборке).
- **БД и ORM (Шаг 2):** Neon PostgreSQL + Prisma ORM + расширение `btree_gist`.
- **Авторизация (Шаг 3):** `jose` (JWT в `httpOnly; Secure; SameSite=Lax` cookie), `bcryptjs`, RBAC (`ADMIN` | `BARBER`), валидация Telegram `initData` через HMAC-SHA256.
- **Telegram (Шаг 6):** `grammY` (webhook `/api/telegram/webhook`), проверка заголовка `X-Telegram-Bot-Api-Secret-Token`.
- **Деплой и планировщик (Шаг 7):** Vercel + Neon + Upstash QStash или cron-job.org (`Authorization: Bearer <CRON_SECRET>`).

## 2. Дизайн-система (референсы: Oversight Supply & Recent.design)
### Цветовая палитра
- `--bg-obsidian`: `#050505` (глубокий чёрный для chiaroscuro-зон)
- `--bg-espresso`: `#0B0A09` (тёплый эспрессо-уголь, основной фон)
- `--bg-stone`: `#EAE4DB` (контрастная архивная каменная секция манифеста в духе `Sedrus` / `Florilegium`, текст `#11100E`)
- `--ink-parchment`: `#EDE6D6` (основная тёплая светлая типографика)
- `--ink-ash`: `#8E867B` (вторичный текст, телеметрия)
- `--accent-brass`: `#C9A46B` (полированная латунь — основной акцент)
- `--accent-crimson`: `#B83227` (1px бритвенная линия и точечные статусные акценты)
- `--glass-dark`: `rgba(18, 16, 14, 0.72)` (дымчатое стекло с `backdrop-blur-md`)

### Типографика
- **Display / Editorial Serif:** `Cormorant Garamond` — сочетание прямого и курсивного начертания в одном заголовке с плотным трекингом.
- **UI / Body Sans:** `Manrope` — чистая геометрическая гарнитура.
- **Telemetry / Indices / Prices:** `JetBrains Mono` — 4-угловая телеметрия Hero, нумерация `01–06`, длительность и цены.

### Архитектура лендинга (`/`)
1. **Header (`Horizon`):** минимальная 3-слотовая стеклянная шапка: статус работы слева, wordmark `NOIR & BLADE` по центру, навигация + CTA `Записаться →` справа.
2. **Hero (`Horizon` + `WebGPU Renderer`):** `ObsidianShaderCanvas` поверх атмосферного фото ателье, 4-угловая телеметрия, крупный serif-заголовок и плавающий блок быстрой записи в `L`-образных угловых скобках.
3. **Marquee (`Stripe Press`):** непрерывная курсивная бегущая строка ритуалов между `1px` линиями.
4. **Services Index (`Vinyl`):** нумерованный список `01–06` слева + динамическое тёмное превью справа.
5. **Barbers Grid (`.solutions` + `Stripe Press Shelf`):** 4-колоночная швейцарская сетка с вертикальными линиями, 3D-подъёмом портретов, ближайшим слотом и переходом в профиль/запись.
6. **Craft Manifesto (`Sedrus`/`Florilegium` + `Scroll Text Disintegration` + `Allo`):** светлый каменный контраст, проявление строк манифеста через `GSAP ScrollTrigger`, ступенчатая лента из 3 фото и компактный тёмный bento-блок статистики + Telegram Mini App.
7. **Reviews Slider:** chiaroscuro-слайдер отзывов с `AnimatePresence` и управлением с клавиатуры (`← / →`).
8. **Location & Contacts + Debossed Footer:** архитектурная карточка карты, бот-карточка, контакты и монументальный низкоконтрастный логотип `NOIR & BLADE` на всю ширину футера.

## 3. Схема базы данных Prisma (Шаг 2)
Модели:
- `User`: `id`, `email` (unique), `passwordHash`, `role` (`ADMIN` | `BARBER`), `createdAt`, `barberProfile?`.
- `Barber`: `id`, `userId?` (unique), `slug` (unique), `name`, `chairNumber`, `grade`, `experienceYears`, `bio`, `approach`, `specializations` (`String[]`), `photoUrl`, `ratingCache`, `telegramChatId?`, `sortOrder`, `isActive`.
- `PortfolioItem`: `id`, `barberId`, `imageUrl`, `title`, `serviceTag`, `caption`, `sortOrder`.
- `Service`: `id`, `slug` (unique), `name`, `category` (`HAIRCUTS` | `BEARD` | `RITUALS` | `COMBOS`), `description`, `durationMinutes`, `priceRub`, `imageUrl`, `included` (`String[]`), `isFeatured`, `sortOrder`, `isActive`.
- `BarberService`: `barberId`, `serviceId`, `priceOverrideRub?`, `durationOverrideMinutes?` (composite PK).
- `WorkingSchedule`: `id`, `barberId`, `dayOfWeek` (`0–6`), `isWorkingDay`, `startTime` (`"10:00"`), `endTime` (`"22:00"`), `lunchStart?`, `lunchEnd?` (unique `barberId + dayOfWeek`).
- `ScheduleException`: `id`, `barberId`, `type` (`DAY_OFF` | `VACATION` | `SICK_LEAVE` | `CUSTOM_HOURS` | `EXTRA_BREAK`), `startsDate`, `endsDate`, `startTime?`, `endTime?`, `note?`, `status` (`APPROVED` | `PENDING` | `REJECTED`), `createdByRole`.
- `Client`: `id`, `name`, `phone` (unique), `telegramUserId?` (unique), `telegramChatId?`, `telegramUsername?`, `createdAt`.
- `ClientBarberNote`: `id`, `clientId`, `barberId`, `note`, `updatedAt` (unique `clientId + barberId` — приватные заметки мастера).
- `Booking`: `id`, `token` (unique, для deep-link `booking_<token>`), `clientId`, `barberId`, `serviceId`, `startsAt` (`Timestamptz`), `endsAt` (`Timestamptz`), `priceRub`, `status` (`PENDING` | `CONFIRMED` | `COMPLETED` | `CANCELLED` | `NO_SHOW`), `source` (`WEB` | `MINI_APP` | `ADMIN`), `comment?`, `createdAt`, `updatedAt`.
- `Review`: `id`, `bookingId?` (unique), `barberId`, `serviceName`, `clientName`, `rating` (`1–5`), `comment`, `adminReply?`, `isPublished`, `createdAt`.
- `NotificationLog`: `id`, `bookingId`, `type` (`CREATED` | `RESCHEDULED` | `CANCELLED` | `REMINDER_24H` | `REMINDER_1H` | `REVIEW_REQUEST` | `BARBER_NEW` | `BARBER_RESCHEDULED` | `BARBER_CANCELLED`), `sentAt` (unique `bookingId + type`).

Обязательное SQL-ограничение миграции:
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Booking"
  ADD CONSTRAINT "booking_no_overlap_per_barber"
  EXCLUDE USING gist (
    "barberId" WITH =,
    tstzrange("startsAt", "endsAt", '[)') WITH &&
  )
  WHERE ("status" IN ('PENDING', 'CONFIRMED'));
```

## 4. API-контракты (Шаги 3–7)
| Метод и маршрут | Доступ | Назначение |
| --- | --- | --- |
| `GET /api/slots` | Public | Свободные слоты по `barberId`/`barberSlug`, `serviceId`, `date` |
| `POST /api/bookings` | Public / TG / Admin | Единое создание записи (`23P01` → `409 Conflict`) |
| `POST /api/auth/login`, `logout`, `GET /api/auth/me` | Public / Auth | JWT в `httpOnly` cookie |
| `CRUD /api/admin/barbers`, `services`, `schedules`, `exceptions`, `bookings`, `reviews` | `ADMIN` | Полное управление |
| `GET /api/admin/analytics` | `ADMIN` | KPI, выручка, топ услуг, загрузка, возвращаемость, heatmap |
| `GET/PATCH /api/barber/*` | `BARBER` | Только свои записи, заметки, исключения, профиль, портфолио, статистика |
| `GET/POST/PATCH /api/tg/*` | TG `initData` | Бронирование, «Мои записи», перенос и отмена из Mini App |
| `POST /api/telegram/webhook` | Secret header | Webhook `grammY` |
| `POST /api/cron/notifications` | `CRON_SECRET` | Напоминания 24ч/1ч и запрос отзыва с `NotificationLog` |

## 5. Безопасность и переменные окружения
См. `.env.example`: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`, `SHOP_TIMEZONE`.
- Проверка `23P01` (exclusion violation) в Prisma возвращает `409 Conflict` с понятным сообщением и свежим списком слотов.
- Все маршруты `/api/admin/*` проверяют `role === 'ADMIN'`, `/api/barber/*` — `role === 'BARBER'` и жёстко фильтруют по `session.barberId`.
- `Telegram initData` проверяется на сервере по HMAC-SHA256 с проверкой `auth_date` (< 24 ч).
