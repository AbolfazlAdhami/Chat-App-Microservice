# ChatApp — گفت‌وگوی آنلاین

ChatApp یک برنامهٔ گفت‌وگوی آنلاین مبتنی بر معماری ریزسرویس است. کد سرور با TypeScript و Node.js نوشته شده و رابط وب با Next.js و TypeScript ساخته شده است. این پروژه شامل درگاه API، احراز هویت با JWT، ذخیره‌سازی جداگانه برای سرویس‌ها، ارتباط رویدادمحور با RabbitMQ و cache با Redis است.

## فهرست

- [معماری](#معماری)
- [سرویس‌ها](#سرویسها)
- [فناوری‌ها](#فناوریها)
- [پیش‌نیازها](#پیشنیازها)
- [راه‌اندازی](#راهاندازی)
- [تنظیمات](#تنظیمات)
- [رابط کاربری](#رابط-کاربری)
- [رابط برنامه‌نویسی](#رابط-برنامهنویسی)
- [ساختار پوشه‌ها](#ساختار-پوشهها)
- [فرمان‌های توسعه](#فرمانهای-توسعه)
- [مشارکت](#مشارکت)
- [مجوز](#مجوز)

## معماری

پروژه از الگوی ریزسرویس استفاده می‌کند:

- **درگاه API:** درخواست‌های کلاینت از درگاه عبور می‌کنند. درگاه توکن را بررسی می‌کند، ورودی‌ها را اعتبارسنجی می‌کند و درخواست را به سرویس مربوط می‌فرستد.
- **ارتباط رویدادمحور:** سرویس‌ها برای انتشار رویدادهای غیرهم‌زمان از RabbitMQ استفاده می‌کنند. برای نمونه، سرویس احراز هویت پس از ثبت‌نام رویداد می‌فرستد و سرویس کاربران آن را دریافت می‌کند.
- **پایگاه‌دادهٔ جدا برای هر سرویس:** هر سرویس داده‌های متعلق به خودش را نگه می‌دارد تا وابستگی سرویس‌ها کمتر باشد.

جریان معمول درخواست چنین است: کلاینت درخواست را به درگاه می‌فرستد؛ درگاه هویت و ورودی را بررسی می‌کند و درخواست را به سرویس احراز هویت، کاربران یا گفتگو می‌سپارد.

## سرویس‌ها

### درگاه — پورت ۴۰۰۰

نقطهٔ ورود عمومی برنامه است. بررسی JWT، مسیریابی درخواست‌ها، تبدیل درخواست و پاسخ و سرآیندهای امنیتی را انجام می‌دهد.

### سرویس احراز هویت — پورت ۴۰۰۳

ثبت‌نام و ورود کاربران، هش‌کردن رمز عبور با bcrypt، صدور access token و refresh token، چرخش و لغو refresh token و انتشار رویداد ثبت کاربر را انجام می‌دهد.

### سرویس کاربران — پورت ۴۰۰۱

اطلاعات نمایهٔ کاربران و جست‌وجوی کاربران را مدیریت می‌کند و رویداد ثبت‌نام را از RabbitMQ دریافت می‌کند.

### سرویس گفتگو — پورت ۴۰۰۲

ساخت و دریافت گفتگو، ارسال و دریافت پیام، صفحه‌بندی پیام‌ها و cache اطلاعات گفتگو را مدیریت می‌کند.

## فناوری‌ها

| بخش | فناوری |
| --- | --- |
| محیط اجرا | Node.js 22 |
| زبان | TypeScript و ماژول‌های ESM |
| مدیریت بسته‌ها | pnpm 10 و workspace |
| رابط وب | Next.js، React و TypeScript |
| چارچوب سرور | Express 5 |
| پایگاه‌دادهٔ احراز هویت | MySQL 8 |
| پایگاه‌دادهٔ کاربران | PostgreSQL 16 |
| پایگاه‌دادهٔ گفتگو | MongoDB 7 |
| cache | Redis 7 |
| صف پیام | RabbitMQ 3 |
| ORM | Sequelize 6 |
| اعتبارسنجی | Zod |
| گزارش‌گیری | Pino |
| اجرای زیرساخت | Docker و Docker Compose |

## پیش‌نیازها

- Node.js نسخهٔ ۲۲ یا بالاتر
- pnpm نسخهٔ ۱۰ یا بالاتر (یا Corepack همراه Node.js)
- Docker و Docker Compose
- Git

## راه‌اندازی

### ۱. نصب وابستگی‌ها

از مسیر ریشهٔ مخزن اجرا کنید:

```bash
corepack pnpm install
```

### ۲. تنظیم متغیرهای محیطی

```bash
cp .env.example .env
```

مقادیر لازم را در فایل `.env` تنظیم کنید. برای اجرا، مقدارهای قوی و تصادفی برای `JWT_SECRET`، `JWT_REFRESH_SECRET` و `INTERNAL_API_TOKEN` بسازید. فایل `.env` محرمانه است و نباید در Git ثبت شود.

### ۳. اجرای زیرساخت داده و پیام‌رسانی

```bash
docker compose up -d rabbitmq redis mongo user-db auth-db
```

### ۴. ساخت بستهٔ مشترک

```bash
corepack pnpm --filter @chatapp/common build
```

### ۵. اجرای سرویس‌های سرور

برای اجرای سرویس‌هایی که فرمان توسعه دارند:

```bash
corepack pnpm dev
```

برای اجرای جداگانهٔ هر سرویس:

```bash
corepack pnpm --filter gateway-service dev
corepack pnpm --filter @chatapp/auth-service dev
corepack pnpm --filter @chatapp/user-service dev
corepack pnpm --filter chat-service dev
```

برای اجرای کل سامانه با Docker Compose:

```bash
docker compose up -d
```

## رابط کاربری

رابط وب در `apps/web` با Next.js و TypeScript پیاده‌سازی شده است. برای اجرای آن:

```bash
corepack pnpm web
```

نشانی پیش‌فرض رابط `http://localhost:3000` است. در حالت معمول، مسیرهای `/api` از طریق rewrite در Next.js به درگاه روی `http://localhost:4000` فرستاده می‌شوند. در صورت نیاز می‌توان نشانی مقصد را با متغیر محیطی `API_INTERNAL_URL` تغییر داد.

اگر access token با کلید `chatapp_access_token` در `localStorage` مرورگر وجود داشته باشد، رابط برای دریافت گفتگوها و پیام‌ها از API استفاده می‌کند؛ در غیر این صورت، رابط با داده‌های نمونه نمایش داده می‌شود. در حال حاضر به‌روزرسانی لحظه‌ای پیام‌ها از طریق WebSocket در رابط پیاده‌سازی نشده است.

## تنظیمات

متغیرهای اصلی در فایل `.env` ریشه قرار می‌گیرند:

| متغیر | کاربرد | مقدار پیش‌فرض یا توضیح |
| --- | --- | --- |
| `NODE_ENV` | محیط اجرای برنامه | `development` |
| `GATEWAY_PORT` | پورت درگاه | `4000` |
| `AUTH_SERVICE_PORT` | پورت احراز هویت | `4003` |
| `USER_SERVICE_PORT` | پورت کاربران | `4001` |
| `CHAT_SERVICE_PORT` | پورت گفتگو | `4002` |
| `JWT_SECRET` | امضای access token | باید مقدار امن تنظیم شود |
| `JWT_EXPIRES_IN` | زمان اعتبار access token | `1d` |
| `JWT_REFRESH_SECRET` | امضای refresh token | باید مقدار امن تنظیم شود |
| `JWT_REFRESH_EXPIRES_IN` | زمان اعتبار refresh token | `30d` |
| `INTERNAL_API_TOKEN` | احراز هویت بین سرویس‌ها | باید مقدار امن تنظیم شود |
| `AUTH_DB_URL` | نشانی MySQL | باید تنظیم شود |
| `USER_DB_URL` | نشانی PostgreSQL | باید تنظیم شود |
| `MONGO_URL` | نشانی MongoDB | باید تنظیم شود |
| `REDIS_URL` | نشانی Redis | باید تنظیم شود |
| `RABBITMQ_URL` | نشانی RabbitMQ | باید تنظیم شود |
| `API_INTERNAL_URL` | مقصد rewrite رابط Next.js | `http://localhost:4000` |

پورت‌های پیش‌فرض زیرساخت عبارت‌اند از RabbitMQ روی `5672`، پنل RabbitMQ روی `15672`، Redis روی `6379`، MongoDB روی `27017`، PostgreSQL روی `5432` و MySQL روی `3306`.

## رابط برنامه‌نویسی

نشانی عمومی API به‌صورت پیش‌فرض `http://localhost:4000` است.

### ثبت‌نام

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "displayName": "نام کاربر",
  "password": "SecurePassword123!"
}
```

### ورود

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

### تازه‌سازی توکن

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "<refresh_token>"
}
```

### لغو توکن‌های کاربر واردشده

این مسیر شناسهٔ کاربر را از access token معتبر می‌گیرد و به `userId` ارسالی در بدنه اعتماد نمی‌کند.

```http
POST /auth/revoke
Authorization: Bearer <access_token>
```

### گفتگوها

مسیرهای گفتگو به access token نیاز دارند.

```http
POST /conversations
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "گفت‌وگوی پروژه",
  "participantIds": ["<user-id-1>", "<user-id-2>"]
}
```

```http
GET /conversations
Authorization: Bearer <access_token>
```

```http
GET /conversations/<conversation-id>
Authorization: Bearer <access_token>
```

### پیام‌ها

```http
POST /conversations/<conversation-id>/messages
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "body": "سلام!"
}
```

```http
GET /conversations/<conversation-id>/messages?limit=50
Authorization: Bearer <access_token>
```

### بررسی سلامت سرویس

هر سرویس مسیر `GET /health` دارد. پاسخ نمونه:

```json
{
  "status": "ok",
  "service": "<service-name>"
}
```

## ساختار پوشه‌ها

```text
.
├── apps/
│   └── web/                  # رابط وب با Next.js و TypeScript
├── packages/
│   └── common/               # کدها و ابزارهای مشترک سرویس‌ها
├── services/
│   ├── gateway-service/      # درگاه API و واسط ارتباط با سرویس‌ها
│   ├── auth-service/         # ثبت‌نام، ورود و مدیریت توکن‌ها
│   ├── user-service/         # نمایه و جست‌وجوی کاربران
│   └── chat-service/         # گفتگوها و پیام‌ها
├── docker-compose.yml        # تعریف سرویس‌ها و زیرساخت Docker
├── pnpm-workspace.yaml       # تعریف بسته‌های عضو workspace
├── package.json              # فرمان‌ها و وابستگی‌های سطح ریشه
└── tsconfig*.json            # تنظیمات TypeScript
```

### `apps/web`

- `app/`: مسیرهای Next.js؛ `page.tsx` صفحهٔ اصلی و `layout.tsx` پوسته و فرادادهٔ سراسری را تعریف می‌کند.
- `app/globals.css`: رنگ‌ها، فونت‌ها، چیدمان و استایل واکنش‌گرا.
- `components/`: اجزای رابط؛ `chat-app.tsx` صفحهٔ اصلی گفتگو را پیاده‌سازی می‌کند.
- `next.config.ts`: تنظیمات Next.js و هدایت مسیرهای `/api` به درگاه.
- `package.json`: فرمان‌های اجرا و build و وابستگی‌های رابط.
- `tsconfig.json` و `next-env.d.ts`: پیکربندی و typeهای TypeScript مربوط به Next.js.
- `.env.example`: نمونهٔ متغیر محیطی رابط.

### `packages/common`

در `src/` کدهای مشترک بین سرویس‌ها قرار دارند: خطاهای HTTP، نوع و نام رویدادها، middleware احراز هویت داخلی، اعتبارسنجی درخواست، خواندن متغیرهای محیطی و logger. این بسته از تکرار کد مشترک جلوگیری می‌کند.

### `services/gateway-service`

درگاه ورودی کلاینت است. `routes/` مسیرها را ثبت می‌کند، `controllers/` درخواست HTTP را مدیریت می‌کند، `middleware/` احراز هویت را انجام می‌دهد، `services/` درخواست را به سرویس‌های داخلی می‌فرستد و `validation/` ورودی‌ها را بررسی می‌کند.

### `services/auth-service`

منطق ثبت‌نام، ورود و توکن‌ها در `services/` قرار دارد. `models/` مدل‌های Sequelize را تعریف می‌کند، `db/` اتصال پایگاه‌داده را نگه می‌دارد، `messaging/` رویدادهای RabbitMQ را منتشر می‌کند و `utils/` ابزارهایی مانند توابع توکن را شامل می‌شود.

### `services/user-service`

مدیریت نمایهٔ کاربران در این سرویس انجام می‌شود. `repositories/` عملیات داده را نگه می‌دارد، `services/` منطق کاربر را پیاده می‌کند، `messaging/` رویدادهای احراز هویت را دریافت یا منتشر می‌کند و `db/` اتصال PostgreSQL را فراهم می‌کند.

### `services/chat-service`

منطق گفتگو و پیام در این سرویس است. `repositories/` دسترسی به MongoDB، `services/` منطق گفتگو و پیام، `cache/` cache گفتگوها، `clients/` اتصال MongoDB و Redis و `messaging/` مصرف رویدادهای RabbitMQ را شامل می‌شوند.

### پوشه‌های رایج داخل سرویس‌ها

- `src/config/`: خواندن و اعتبارسنجی تنظیمات محیطی.
- `src/routes/`: تعریف مسیرهای HTTP.
- `src/controllers/`: تبدیل درخواست HTTP به فراخوانی منطق برنامه و پاسخ مناسب.
- `src/services/`: منطق اصلی برنامه.
- `src/repositories/`: خواندن و نوشتن داده‌ها.
- `src/models/` و `src/db/`: مدل‌ها و اتصال پایگاه‌داده.
- `src/middleware/`: کدهای میان‌افزار مانند احراز هویت و مدیریت خطا.
- `src/validation/`: schemaهای اعتبارسنجی ورودی.
- `src/types/`: نوع‌های داده و قراردادهای TypeScript.
- `src/utils/`: توابع کمکی و ابزارهای مشترک همان سرویس.
- `Dockerfile`: دستور ساخت image همان سرویس.

### فایل‌های ریشه

- `.env.example`: نمونهٔ تنظیمات؛ رمزهای واقعی را در این فایل ننویسید.
- `docker-compose.yml`: تعریف پایگاه‌داده‌ها، صف پیام و سرویس‌های برنامه.
- `pnpm-lock.yaml`: نسخه‌های دقیق وابستگی‌ها برای نصب یکسان.
- `pnpm-workspace.yaml`: فهرست پوشه‌های عضو workspace.
- `tsconfig.base.json` و `tsconfig.json`: تنظیمات اصلی TypeScript.
- `request.http`: نمونه درخواست‌های HTTP برای آزمایش دستی.
- `README.md`: راهنمای همین پروژه.

## فرمان‌های توسعه

| فرمان | کاربرد |
| --- | --- |
| `corepack pnpm install` | نصب وابستگی‌های همهٔ بسته‌ها |
| `corepack pnpm web` | اجرای رابط Next.js در حالت توسعه |
| `corepack pnpm build:web` | ساخت نسخهٔ تولید رابط وب |
| `corepack pnpm dev` | اجرای سرویس‌های دارای فرمان توسعه |
| `corepack pnpm build` | ساخت بسته‌ها و سرویس‌ها |
| `corepack pnpm lint` | اجرای بررسی کد برای بسته‌هایی که lint دارند |
| `corepack pnpm format` | بررسی قالب‌بندی برای بسته‌هایی که format دارند |

## مشارکت

۱. مخزن را fork کنید.
۲. برای تغییر خود یک شاخه بسازید: `git checkout -b feature/my-change`
۳. تغییرات را ثبت کنید: `git commit -m "شرح تغییر"`
۴. شاخه را push کنید و درخواست ادغام باز کنید.

## مجوز

این پروژه تحت مجوز ISC منتشر شده است. متن کامل مجوز در صورت وجود در فایل `LICENSE` قرار می‌گیرد.