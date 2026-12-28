# Подробное руководство по настройке и деплою NOIR & BLADE

Это пошаговая инструкция для первого запуска проекта **NOIR & BLADE** (Ташкент) в продакшене:
1. База данных **Neon (PostgreSQL)**
2. **Telegram-бот** и **Telegram Mini App** через `@BotFather`
3. Деплой на **Vercel**
4. Внешний **Cron-планировщик** уведомлений (**Upstash QStash** или **cron-job.org**)

Все терминальные команды приведены для **Windows PowerShell**.

---

## 1. Настройка базы данных Neon (PostgreSQL)

> Если вы уже используете проект `noir-blade` в Neon (`ancient-night-92019512`), этот шаг нужен только для переноса на новый аккаунт или отдельную продакшен-БД.

1. Откройте [https://console.neon.tech](https://console.neon.tech) и войдите через GitHub или Google.
2. Нажмите кнопку **Create a project** (или **New Project** в правом верхнем углу).
3. Заполните форму:
   - **Project name:** `noir-blade-prod`
   - **Postgres version:** `17` или `18` (подойдёт любая версия >= 15 с поддержкой `btree_gist`)
   - **Region:** выберите ближайший регион, например **AWS Europe (Frankfurt) — eu-central-1**
   - Нажмите **Create project**.
4. Откроется экран **Dashboard**. В правом верхнем углу нажмите кнопку **Connect** (или найдите блок **Connection Details**).
5. Получите **две** строки подключения:
   - **Для `DATABASE_URL` (Pooled):** убедитесь, что переключатель **Connection pooling** включён (**ON**). В выпадающем списке **Branch** выберите `main`, в **Database** — `neondb`. Нажмите иконку копирования рядом со строкой `postgresql://...-pooler....` и сохраните её как `DATABASE_URL`.
   - **Для `DIRECT_URL` (Direct):** переключите **Connection pooling** в положение **OFF**. Скопируйте строку **без** `-pooler` в хосте и сохраните её как `DIRECT_URL`.
6. Локально в папке проекта `noir-blade` откройте `.env` (или скопируйте `.env.example` в `.env`), вставьте обе строки и примените миграции (включая расширение `btree_gist` и `EXCLUDE USING gist` защиту от двойного бронирования) и начальные данные:

```powershell
Set-Location "d:\Курсы ИИ разработчик\Уроки по курсу Al разработчик\noir-blade"
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
```

7. Чтобы убедиться, что защита `btree_gist` и данные на месте, выполните проверки:

```powershell
npm.cmd run test:booking
npm.cmd run test:cron
```

---

## 2. Создание Telegram-бота и Mini App через `@BotFather`

1. Откройте Telegram и найдите официального бота **@BotFather** (с синей галочкой верификации). Нажмите **Запустить** / **Start**.
2. Отправьте команду:
   ```text
   /newbot
   ```
3. Введите отображаемое имя бота, например:
   ```text
   NOIR & BLADE Tashkent
   ```
4. Введите username бота (обязательно латиница, без пробелов, заканчивается на `bot`), например:
   ```text
   noir_blade_uz_bot
   ```
   > Запомните этот username **без `@`** — он пойдёт в `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`.
5. `@BotFather` пришлёт сообщение со строкой **Use this token to access the HTTP API:** вида `7123456789:AAH...`. Скопируйте его — это ваш `TELEGRAM_BOT_TOKEN`.
6. Сгенерируйте секрет для webhook (`TELEGRAM_WEBHOOK_SECRET`), выполнив в PowerShell:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```
7. Настройте **кнопку меню (Mini App)** в `@BotFather`:
   - Отправьте `/mybots`.
   - Нажмите кнопку с именем вашего бота.
   - Нажмите **Bot Settings** → **Menu Button** → **Configure menu button**.
   - Когда появится свой HTTPS-домен от Vercel (из шага 3), отправьте URL:
     ```text
     https://ВАШ-ДОМЕН.vercel.app/tg
     ```
   - Отправьте название кнопки:
     ```text
     Записаться
     ```
8. Настройте список команд в `@BotFather`:
   - Отправьте `/setcommands` → выберите вашего бота → отправьте текст:
     ```text
     start - Главное меню и привязка записи
     bookings - Мои записи
     contacts - Адрес и контакты в Ташкенте
     ```
9. *(Опционально, для уведомлений мастерам)* Попросите каждого барбера:
   - Найти в Telegram **@userinfobot**, нажать **Start** и скопировать свой числовой `Id` (например, `123456789`).
   - Один раз нажать **Start** в вашем новом боте `@noir_blade_uz_bot` (иначе Telegram запретит боту писать первым).
   - В админ-панели `/admin` → вкладка **Мастера** → кнопка редактирования мастера → вставьте числовой `Id` в поле **Telegram Chat ID** и сохраните.

---

## 3. Деплой на Vercel

1. Откройте [https://vercel.com/new](https://vercel.com/new) и войдите через GitHub.
2. В разделе **Import Git Repository** найдите репозиторий `noir-blade` (`ludmilajarova507/noir-blade`) и нажмите **Import**.
3. В окне **Configure Project**:
   - **Framework Preset:** `Next.js` (определится автоматически)
   - **Root Directory:** `./` (оставьте по умолчанию)
   - **Build Command:** оставьте по умолчанию (`npm run build` — в `package.json` уже прописано `prisma generate && next build --webpack`)
   - **Install Command:** оставьте по умолчанию (`npm install`)
4. Раскройте секцию **Environment Variables** и по очереди добавьте **все 9 переменных** (нажимайте **Add** после каждой пары `Key` / `Value`):

| Key | Value / откуда взять |
| :--- | :--- |
| `DATABASE_URL` | Pooled-строка Neon (содержит `-pooler`) |
| `DIRECT_URL` | Direct-строка Neon (без `-pooler`) |
| `JWT_SECRET` | Сгенерируйте командой ниже (64 символа) |
| `TELEGRAM_BOT_TOKEN` | Токен от `@BotFather` |
| `TELEGRAM_WEBHOOK_SECRET` | Секрет из шага 2.6 |
| `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` | Username бота без `@` (например `noir_blade_uz_bot`) |
| `NEXT_PUBLIC_APP_URL` | Ваш URL Vercel после первого деплоя, например `https://noir-blade.vercel.app` (без `/` в конце) |
| `SHOP_TIMEZONE` | `Asia/Tashkent` |
| `CRON_SECRET` | Сгенерируйте командой ниже (48 символов) |

Команда генерации `JWT_SECRET` и `CRON_SECRET` в PowerShell:
```powershell
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex')); console.log('CRON_SECRET=' + require('crypto').randomBytes(24).toString('hex'));"
```

5. Нажмите **Deploy** и дождитесь статуса **Ready** (около 1–2 минут).
6. Скопируйте выданный домен (например, `https://noir-blade.vercel.app`).
7. Если домен не был известен заранее, зайдите в проект на Vercel → вкладка **Settings** → **Environment Variables** → найдите `NEXT_PUBLIC_APP_URL` → нажмите `⋯` → **Edit** → укажите точный HTTPS-домен → **Save**. Затем откройте вкладку **Deployments** → нажмите `⋯` на последнем деплое → **Redeploy**.
8. **Привяжите Telegram Webhook** к продакшен-домену (подставьте ваши значения):

```powershell
$token = "ВАШ_TELEGRAM_BOT_TOKEN"
$secret = "ВАШ_TELEGRAM_WEBHOOK_SECRET"
$appUrl = "https://ВАШ-ДОМЕН.vercel.app"

Invoke-RestMethod -Method Post `
  -Uri "https://api.telegram.org/bot$token/setWebhook" `
  -ContentType "application/json" `
  -Body (@{
    url = "$appUrl/api/telegram/webhook"
    secret_token = $secret
    drop_pending_updates = $true
  } | ConvertTo-Json)
```

Ожидаемый ответ: `ok: True`, `description: "Webhook was set"`.
Для проверки откройте в браузере `https://ВАШ-ДОМЕН.vercel.app/api/telegram/webhook` — должно вернуться `{"ok":true,"botConfigured":true}`.

9. Вернитесь в `@BotFather` → `/mybots` → ваш бот → **Bot Settings** → **Menu Button** → **Configure menu button** и укажите `https://ВАШ-ДОМЕН.vercel.app/tg`.

---

## 4. Настройка внешнего Cron-планировщика (`/api/cron/notifications`)

Endpoint `https://ВАШ-ДОМЕН.vercel.app/api/cron/notifications` защищён `CRON_SECRET` (принимает `GET` и `POST` с заголовком `Authorization: Bearer <CRON_SECRET>` или `x-cron-secret: <CRON_SECRET>`). Он отправляет:
- напоминания за **24 часа** (с inline-кнопками «Подтвердить» / «Перенести» / «Отменить»);
- напоминания за **1 час**;
- запросы **отзыва** после завершения визита (`COMPLETED` или через 30 минут после окончания).

Благодаря уникальному индексу `NotificationLog(bookingId, type)` дубли исключены — безопасно запускать каждые **15 минут**.

### Вариант A: Upstash QStash (рекомендуется для Vercel)

1. Перейдите на [https://console.upstash.com](https://console.upstash.com) и войдите через GitHub или Google.
2. В верхнем меню выберите вкладку **QStash**.
3. В левом меню нажмите **Schedules**.
4. Нажмите кнопку **Create Schedule** (справа вверху).
5. Заполните поля:
   - **Destination URL:** `https://ВАШ-ДОМЕН.vercel.app/api/cron/notifications`
   - **Schedule (Cron Expression):** `*/15 * * * *` (каждые 15 минут)
   - **HTTP Method:** `POST`
   - В разделе **Headers** нажмите **Add Header**:
     - **Key:** `Authorization`
     - **Value:** `Bearer ВАШ_CRON_SECRET`
   - **Retries:** `2`
6. Нажмите **Create** (или **Save**).
7. Чтобы проверить немедленно, откройте созданное расписание и нажмите **Trigger now** — в логах **Events** должен появиться статус `200 OK` с JSON-отчётом (`reminders24h`, `reminders1h`, `reviewRequests`).

### Вариант B: cron-job.org (бесплатный альтернативный вариант)

1. Зарегистрируйтесь на [https://console.cron-job.org](https://console.cron-job.org) и подтвердите email.
2. В левом меню выберите **Cronjobs** → нажмите кнопку **CREATE CRONJOB**.
3. На вкладке **Common**:
   - **Title:** `NOIR & BLADE Notifications`
   - **URL:** `https://ВАШ-ДОМЕН.vercel.app/api/cron/notifications`
   - **Execution schedule:** выберите **Every 15 minutes** (или Custom cron `*/15 * * * *`)
4. Перейдите на вкладку **Advanced**:
   - **Request method:** `GET` (или `POST`)
   - В блоке **Headers** нажмите **+ Add**:
     - **Key:** `Authorization`
     - **Value:** `Bearer ВАШ_CRON_SECRET`
5. Вернитесь к кнопке внизу и нажмите **CREATE**.
6. В списке задач нажмите **Test run** (иконка Play) — убедитесь, что вернулся статус **200 OK** и JSON `{ "ok": true, ... }`.

### Ручная проверка из PowerShell

```powershell
$appUrl = "https://ВАШ-ДОМЕН.vercel.app"
$cronSecret = "ВАШ_CRON_SECRET"

Invoke-RestMethod -Method Get `
  -Uri "$appUrl/api/cron/notifications" `
  -Headers @{ Authorization = "Bearer $cronSecret" }
```

---

## 5. Проверка после запуска (чек-лист)

- [ ] Главная страница `/` открывается, карта Ташкента (`ул. Тараса Шевченко, 24`) загружается, цены отображаются в `сум`.
- [ ] На `/booking` доступны реальные слоты из Neon, после записи отображается кнопка deep-link на вашего бота.
- [ ] `/admin` доступен под `admin@noirblade.uz` / `Admin123!` (после первого запуска обязательно смените пароль в БД!).
- [ ] `/barber` доступен под `artem@noirblade.uz` / `Barber123!` и видит только свои записи.
- [ ] `/tg` открывается из кнопки меню в Telegram без десктопной шапки и подтягивает тему Telegram.
- [ ] Вызов `/api/cron/notifications` без заголовка возвращает `401`, с `Authorization: Bearer <CRON_SECRET>` — `200 OK`.
