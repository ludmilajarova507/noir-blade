# NOIR & BLADE — Премиальный барбершоп-ателье (Ташкент)

Полноценный веб-проект барбершопа **NOIR & BLADE** (`Ташкент, ул. Тараса Шевченко, 24`, `+998 (71) 200-18-90`, валюта `сум`, часовой пояс `Asia/Tashkent`):
- Awwwards-лендинг и многостраничный сайт (`/`, `/services`, `/barbers`, `/barbers/[slug]`, `/booking`, `/about`, `/contacts`) на **Three.js**, **GSAP (ScrollTrigger)**, **Motion** и тёмной интерактивной карте **Leaflet**.
- **Telegram Mini App** (`/tg`) с поддержкой `WebApp.themeParams` и **единый Telegram-бот** (`grammY`, webhook `/api/telegram/webhook`, deep-link `booking_<token>`, интерактивный сбор отзывов 1–5★).
- **Админ-панель** (`/admin`, RBAC `ADMIN`): CRUD барберов (8 мастеров) и услуг, редактор графика и 5 типов исключений, управление записями, модерация отзывов, дашборд аналитики (8 метрик + heatmap 7×12).
- **Личный кабинет мастера** (`/barber`, RBAC `BARBER`): полная изоляция по `session.barberId`, записи, карточка клиента с приватными заметками, график и исключения, профиль и загрузка портфолио, личная статистика.
- **Защита от двойного бронирования:** PostgreSQL `btree_gist` + `EXCLUDE USING gist` constraint на `(barberId, tstzrange(startsAt, endsAt, '[)'))`, возврат `409 Conflict` со свежими слотами.
- **Планировщик уведомлений** (`/api/cron/notifications`): напоминания за 24 ч (с кнопками), за 1 ч и запрос отзыва после визита с идемпотентностью через `NotificationLog(bookingId, type)`.

## Документация
- [PRD.md](./PRD.md) — продуктовые требования и критерии приёмки
- [SPEC.md](./SPEC.md) — техническая спецификация, дизайн-система, схема БД и API
- [TASKS.md](./TASKS.md) — пошаговый план разработки (все 7 шагов выполнены)
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) — подробная пошаговая инструкция по настройке **Neon**, **@BotFather**, **Vercel** и **Upstash QStash / cron-job.org**

## Скрипты (Windows PowerShell)
```powershell
npm.cmd install            # установка зависимостей
npm.cmd run dev            # запуск dev-сервера (webpack)
npm.cmd run build          # prisma generate + production build (webpack)
npm.cmd run start          # запуск production-сборки
npm.cmd run lint           # проверка ESLint
npm.cmd run typecheck      # проверка TypeScript (tsc --noEmit)

# База данных Neon PostgreSQL + Prisma
npm.cmd run db:generate    # генерация Prisma Client
npm.cmd run db:migrate     # применение миграций (включая btree_gist)
npm.cmd run db:seed        # заполнение демо-данными (Ташкент)
npm.cmd run db:studio      # визуальный просмотр БД

# Тесты
npm.cmd run test:booking   # unit-тесты слотов + конкурентная гонка (23P01 -> 409)
npm.cmd run test:telegram  # HMAC-SHA256 валидация initData и логика уведомлений
npm.cmd run test:cron      # идемпотентность NotificationLog и прогон cron
npm.cmd run test:e2e       # E2E-тесты Playwright (Chromium)
```

## Демо-доступы (`/login`)
- **Администратор (`ADMIN`):** `admin@noirblade.uz` / `Admin123!` → `/admin`
- **Мастера (`BARBER`, 8 шт.):** `artem@noirblade.uz`, `marat@noirblade.uz`, `ilya@noirblade.uz`, `timur@noirblade.uz`, `rustam@noirblade.uz`, `davron@noirblade.uz`, `sanzhar@noirblade.uz`, `aziz@noirblade.uz` / `Barber123!` → `/barber`

> Примечание: портреты `barber-sanzhar.jpg` и `barber-aziz.jpg` временно переиспользуют кадры из лукбука — их можно заменить своими фото прямо в `/admin` → вкладка **Мастера**.
