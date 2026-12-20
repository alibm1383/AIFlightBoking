# اتصال فرانت به بک‌اند مخزن

## محدوده و اجرا

قابلیت‌های موجود فرانت به `backend/identity-service` (FastAPI) و `backend/flight-service` (ASP.NET Core 9) متصل‌اند. UI و قابلیت‌های تازه خارج از محدوده‌اند. endpointهای مدیریت کاربران، حذف آواتار و فیلترهای اضافی API که رابط فعلی ندارند به محصول اضافه نمی‌شوند.

مرورگر در اجرای معمولی فقط `http://127.0.0.1:5173` را می‌بیند. `VITE_API_BASE_URL` خالی و درخواست‌ها نسبی هستند. dev و preview پورت ثابت ۵۱۷۳ و `strictPort` دارند.

| مسیر                                        | مقصد پیش‌فرض                               |
| ------------------------------------------- | ------------------------------------------ |
| `/auth`، `/profile`، `/static` و `/uploads` | `ACCOUNT_API_TARGET=http://127.0.0.1:8000` |
| `/api` و `/images`                          | `TRAVEL_API_TARGET=http://127.0.0.1:5041`  |

متغیرهای target مخصوص سرور Vite هستند؛ تغییر `.env.local` نیازمند راه‌اندازی مجدد Vite است. `npm run dev` فقط فرانت را اجرا می‌کند. برای اجرای معمولی، سرویس‌ها و PostgreSQL با تنظیمات محیط خودشان باید در دسترس باشند. هر دو سرویس جدول‌های مشترک کاربران، نقش‌ها و ایرلاین‌ها را مصرف می‌کنند و باید به دیتابیس یکسان اشاره کنند.

سرویس حساب تنظیمات `DB_USER`، `DB_PASSWORD`، `DB_HOST`، `DB_PORT`، `DB_NAME` و `SECRET_KEY` را از محیط یا `backend/identity-service/.env` می‌خواند. سرویس پرواز از `ConnectionStrings__DefaultConnection` استفاده می‌کند. اطلاعات واقعی اتصال داخل فرانت یا مخزن ثبت نشود.

در استقرار `dist`، وب‌سرور باید همین مسیرهای API و فایل را proxy و مسیرهای Vue Router را به `index.html` هدایت کند. تنظیم Vite فقط برای dev/preview است.

## قراردادهای بررسی‌شده

| متد  | مسیر                                                  | قرارداد                                                                                                                            |
| ---- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| POST | `/auth/login`                                         | URL-encoded با `username`، `password` و `grant_type=password`؛ پاسخ `access_token`                                                 |
| POST | `/auth/register/customer`                             | `FirstName`، `LastName`، `PhoneNumber`، `Email`، `BirthDate`، `Gender` و `Password`                                                |
| POST | `/auth/register/airline`                              | `CompanyName`، `PhoneNumber`، `Password` و `Email` اختیاری؛ ایرلاین جدید تا تأیید مدیر غیرفعال است                                 |
| GET  | `/profile/me`                                         | پروفایل PascalCase شامل `RoleId` و جزئیات نقش؛ مدیر ۱، ایرلاین ۲، مسافر ۳                                                          |
| PUT  | `/profile/update/customer` و `/profile/update/admin`  | `FirstName`، `LastName`، `BirthDate`، `Gender` و `Email`                                                                           |
| PUT  | `/profile/update/airline`                             | `CompanyName` و `Email`                                                                                                            |
| POST | `/profile/upload-avatar`                              | multipart با `file`؛ فایل از `/static/uploads/...` دریافت می‌شود                                                                   |
| PUT  | `/profile/change-password`                            | `CurrentPassword`، `NewPassword` و `ConfirmNewPassword`                                                                            |
| GET  | `/api/Airports`، `/api/Airports/{id}` و `/api/Cities` | آرایه/جزئیات؛ تصویر احتمالی در `/images/...`                                                                                       |
| GET  | `/api/Flights`                                        | `SourceId`، `DestinationId`، `DepartureDate` میلادی، `PageNumber` و `PageSize`؛ پاسخ `{ items, totalCount, pageNumber, pageSize }` |
| GET  | `/api/Flights/{id}` و `/api/Flights/{id}/passengers`  | اطلاعات پرواز و مسافران                                                                                                            |
| POST | `/api/Bookings`                                       | `userId`، `flightId` و `passengers`؛ پاسخ واقعی **201 با بدنهٔ خالی**                                                               |
| GET  | `/api/Bookings/{userId}`                              | رزروها شامل شهرها، PNR و مبلغ؛ تاریخ رزرو و وضعیت در DTO فعلی نیستند                                                               |
| GET  | `/api/Bookings/{bookingId}/passengers`                | مسافران ذخیره‌شدهٔ رزرو                                                                                                             |
| POST | `/api/Cities` و `/api/Airports`                       | multipart مطابق DTO، شامل تصویر اختیاری؛ پاسخ 201 خالی                                                                             |
| POST | `/api/Flights`                                        | مشخصات موجود فرم؛ بک‌اند ظرفیت باقی‌مانده را از `capacity` تعیین می‌کند؛ پاسخ 201 خالی                                             |

جنسیت ۰/۱ است. شناسهٔ ایرلاین همان `UserId` پروفایل/JWT است. خواندن JWT در فرانت صرفاً برای دادهٔ رابط است؛ اعتبارسنجی در بک‌اند حساب انجام می‌شود.

برای حفظ لیست و مرتب‌سازی فعلی بدون افزودن UI صفحه‌بندی، `travelApi.flights` صفحات ۱۰۰تایی را تا `totalCount` می‌خواند و یک آرایه به صفحه تحویل می‌دهد. پاسخ آرایه‌ای قدیمی هم پشتیبانی می‌شود.

بک‌اند `/api/Airlines` عمومی ندارد. `/users/airlines` مخصوص مدیر است و جایگزین عمومی آن نیست. درخواست ناموجود حذف شده و همان متن جایگزین موجود «ایرلاین {id}» نمایش داده می‌شود.

رزرو با بدنهٔ خالی موفق تلقی می‌شود؛ شناسهٔ رزرو اختراع نمی‌شود. رسید اولیه از اطلاعات ارسال‌شده و بلیط تاریخچه از رزرو و مسافران ذخیره‌شده خوانده می‌شود. تاریخ رزرو غایب در DTO با تاریخ پرواز جایگزین نمی‌شود.

## خطا و نشست

`services/http.ts` توکن Bearer، خطاهای `detail` و `errors/title/message`، کلیدهای PascalCase/camelCase، آرایه‌های `$values` و پاسخ خالی را پشتیبانی می‌کند. پاسخ 401 نشست را پاک می‌کند و رویداد انقضای نشست می‌فرستد. توکن با کلید `token` نگهداری می‌شود و UI موجود خطاها را نشان می‌دهد.

## تست واقعی و قابل تکرار

از داخل `Front`:

```sh
python3 -m venv /tmp/aiflight-test-venv
/tmp/aiflight-test-venv/bin/pip install -r tests/integration/requirements.txt
PYTHON_COMMAND=/tmp/aiflight-test-venv/bin/python \
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome \
npm run test:integration
```

پیش‌نیازها: Node سازگار و وابستگی‌های npm، SDK دات‌نت ۹، فایل‌های اجرایی سرور PostgreSQL و Chrome/Chromium. اگر `dotnet` در PATH نیست، `DOTNET_COMMAND` مسیر کامل آن است. `PG_BIN` پیش‌فرض `/usr/lib/postgresql/16/bin` و قابل تنظیم است. بدون Chrome سیستم، مرورگر Playwright را نصب کنید و متغیر مسیر مرورگر را ندهید.

runner یک cluster موقت PostgreSQL روی پورت آزاد می‌سازد، مدل واقعی EF را ایجاد و ۱۰۵ پرواز و حساب‌های تست را seed می‌کند. برنامهٔ واقعی FastAPI و کنترلرها/سرویس‌ها/Repositoryهای واقعی ASP.NET از کد بک‌اند مصرف می‌شوند. میزبان تست C# فقط bootstrap و ایجاد دیتابیس را فراهم و `ISmsSender` را غیرفعال می‌کند؛ راه‌اندازی production، migrationها و ارسال واقعی پیامک در این تست بررسی نمی‌شوند.

تست‌های موجود Python طبق fixture خودشان از SQLite حافظه‌ای استفاده می‌کنند. تست مرورگر از HTTP واقعی، پروکسی Vite و PostgreSQL مشترک دو سرویس استفاده می‌کند و هیچ پاسخ API را mock نمی‌کند. فرانت تست نیز روی پورت موقت مستقل اجرا می‌شود و سرور فعلی را reuse نمی‌کند. دیتابیس، آپلودها و build artifactها در پایان حذف و سرویس‌های تست متوقف می‌شوند. مسیر logهای باقی‌مانده در `/tmp` چاپ می‌شود.

سناریوها: ثبت‌نام/ورود مسافر، ذخیره و بازیابی پروفایل، جست‌وجوی دو صفحه، رزرو 201 خالی، کاهش ظرفیت، مسافران و بلیط تاریخچه، آواتار و فایل استاتیک، تغییر رمز، خطاهای 422 و 401، شهر/فرودگاه با تصویر، نقش ایرلاین، ثبت پرواز و مسافران آن.

`npm run test:e2e` همچنان تست کنترل‌شدهٔ رابط است و جای تست واقعی را نمی‌گیرد. قابلیت‌های API فاقد رابط فعلی، پرداخت بانکی و ارسال پیامک واقعی در محدودهٔ این کار نیستند.
