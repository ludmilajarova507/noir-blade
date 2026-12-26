# NOIR & BLADE — Премиальный барбершоп-ателье

Полноценный веб-проект барбершопа: многостраничный сайт уровня Awwwards, Telegram Mini App (`/tg`), единый Telegram-бот (`grammY`), админ-панель (`/admin`), личный кабинет мастера (`/barber`) и планировщик уведомлений (`/api/cron/notifications`).

## Документация
- [PRD.md](./PRD.md) — продуктовые требования и критерии приёмки
- [SPEC.md](./SPEC.md) — техническая спецификация, дизайн-система, схема БД и API
- [TASKS.md](./TASKS.md) — пошаговый план разработки

## Локальный запуск (Windows PowerShell)
```powershell
npm.cmd install
npm.cmd run dev
```

## Проверки
```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
```

## Текущий статус
Выполняется **Шаг 1** — визуальная часть (Awwwards-лендинг `/` и многостраничный сайт `/services`, `/barbers`, `/barbers/[slug]`, `/booking`, `/about`, `/contacts`).
