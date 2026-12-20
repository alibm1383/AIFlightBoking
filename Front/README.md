# GeoTrip — Vue 3

انتقال رابط و منطق `Theme/geotrip` به Vue 3، TypeScript، Tailwind CSS 4، Pinia و shadcn-vue. مبنای این نسخه کد Theme است.

## اجرا با یک پورت

```sh
npm ci
npm run dev
```

برنامه در `http://127.0.0.1:5173` اجرا می‌شود. تمام APIها از همین مبدأ فراخوانی می‌شوند و dev و preview پورت ثابت ۵۱۷۳ دارند. اگر این پورت اشغال باشد، سرور پورت دیگری انتخاب نمی‌کند.

سرویس حساب در `backend/identity-service` و سرویس پرواز در `backend/flight-service` باید با PostgreSQL مشترک اجرا شوند؛ `npm run dev` بک‌اند را اجرا نمی‌کند. مقصدهای پیش‌فرض به‌ترتیب `http://127.0.0.1:8000` و `http://127.0.0.1:5041` هستند. برای تغییر مقصد پروکسی، `.env.example` را به `.env.local` کپی و `ACCOUNT_API_TARGET` و `TRAVEL_API_TARGET` را تنظیم کنید. این متغیرها مخصوص سرور توسعه هستند و داخل کد مرورگر قرار نمی‌گیرند.

در production علاوه بر میزبانی `dist`، مسیرهای `/api`، `/auth`، `/profile`، `/static` و `/images` را در وب‌سرور به سرویس مربوط هدایت کنید و fallback مسیرهای Vue را به `index.html` بدهید. جزئیات در [integration.md](context/integration.md) است.

## ساخت و بررسی

نسخهٔ Node.js باید با `engines` در `package.json` سازگار باشد.

```sh
npm run type-check
npm run build
npm run preview
npm run format:check
```

`build` ابتدا بررسی TypeScript و سپس ساخت production را انجام می‌دهد. preview هم از پورت ۵۱۷۳ استفاده می‌کند؛ پیش از اجرای آن سرور dev را متوقف کنید.

## تست مرورگر

```sh
npx playwright install chromium
npm run test:e2e
```

یا با Chrome نصب‌شدهٔ سیستم در لینوکس:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome npm run test:e2e
```

اگر پراکسی سیستم برای localhost اختلال ایجاد کند، `NO_PROXY=127.0.0.1,localhost` تنظیم یا متغیرهای HTTP_PROXY/HTTPS_PROXY برای اجرای تست خالی شوند. تست‌ها از پاسخ‌های کنترل‌شده استفاده می‌کنند و با سرویس واقعی رزرو ثبت نمی‌کنند.

## تست یکپارچه‌سازی واقعی

```sh
python3 -m venv /tmp/aiflight-test-venv
/tmp/aiflight-test-venv/bin/pip install -r tests/integration/requirements.txt
PYTHON_COMMAND=/tmp/aiflight-test-venv/bin/python \
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome \
npm run test:integration
```

پیش‌نیازهای دیگر: SDK دات‌نت ۹ و سرور PostgreSQL. مسیر SDK با `DOTNET_COMMAND` و مسیر ابزارهای PostgreSQL با `PG_BIN` قابل تنظیم است. runner دیتابیس، سرویس‌ها و فرانت را روی پورت‌های موقت اجرا می‌کند؛ دادهٔ واقعی محیط توسعه را تغییر نمی‌دهد و پیامک ارسال نمی‌کند. APIها mock نمی‌شوند. فایل‌ها و دیتابیس تست در پایان پاک می‌شوند و logها در `/tmp` می‌مانند. جزئیات و محدودیت‌ها در [راهنمای اتصال](context/integration.md) است.

## ساختار و کانتکست

- هر صفحه داخل `src/pages/<page>/` است؛ `components`، `modals` و منطق اختصاصی کنار همان صفحه قرار می‌گیرند.
- اجزای مشترک در `src/components/` و پایه‌های رسمی shadcn-vue در `src/components/ui/` هستند. تنظیم رجیستری در `components.json` قرار دارد و اجزا مطابق [مستندات رسمی shadcn-vue](https://www.shadcn-vue.com/docs/installation/vite) اضافه شده‌اند.
- APIها در `src/services/`، وضعیت مشترک در `src/stores/` و مسیرها و دسترسی نقش‌ها در `src/router/` هستند.
- رنگ، فونت و تصاویر مصرف‌شده از Theme در `src/assets/main.css` و `public/theme/` قرار دارند.

پیش از هر تغییر فرانت، [کانتکست فرانت](context/README.md) و [کارهای فعال](context/tasks.md) را بخوانید و همراه با تغییر، توضیحات و گزارش را به‌روز کنید. راهنمای عمومی پروژه [agent.md](../agent.md) است. در مرحلهٔ اتصال API، تغییرات بک‌اند به وابستگی لازم اجرای حساب و اصلاح مسیر قدیمی تست محدود شده‌اند.

## محدودیت‌های منتقل‌شده از Theme

- ثبت رزرو مستقیم است؛ endpoint درگاه پرداخت در منبع وجود ندارد.
- جزئیات پرداخت از رزروها نمایش داده می‌شود و ادعای تراکنش بانکی ندارد.
- تنظیمات، مسافران دائمی، حذف حساب و تأیید دومرحله‌ای API عملیاتی ندارند؛ رابط آن‌ها محدودیت را نشان می‌دهد و ذخیره یا حذف واقعی انجام نمی‌دهد.
- اطلاعات قیمت در واحد ریال و نمایش تاریخ شمسی است؛ تاریخ جست‌وجو میلادی به API ارسال می‌شود.
- نگاشت همهٔ صفحات و تفاوت‌های عمدی نسبت به منبع در [theme-migration.md](context/theme-migration.md) ثبت شده است.
