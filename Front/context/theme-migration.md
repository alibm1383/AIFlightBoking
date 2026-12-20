# نگاشت Theme به Vue 3

همهٔ مسیرهای پیاده‌سازی زیر نسبت به `Front/src/pages/` هستند. HTMLهای قدیمی نیز به‌صورت alias یا redirect پشتیبانی می‌شوند.

| منبع در Theme/geotrip                       | مسیر برنامه                      | پوشهٔ صفحه                                                                        |
| ------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------- |
| `home-flight.html` و `home-flight (3).html` | `/`                              | `home/`                                                                          |
| `flight-list-01.html`                       | `/flights`                       | `flights/`؛ منطق `useFlights.ts`، مرتب‌سازی در `components` و جزئیات در `modals` |
| `flight-list-02.html`                       | `/manage/flights/:id/passengers` | `flight-passengers/`                                                             |
| `booking-page.html`                         | `/flights/:id`                   | `flight-detail/`؛ شرایط سفر در `components` و منطق کنار صفحه                     |
| `bookingpage-02.html`                       | `/booking/:id`                   | `booking/`؛ فرم مسافر در `components` و منطق `useBooking.ts`                     |
| `bookingpage-success.html`                  | `/booking/success`               | `booking-success/`؛ رسید چاپ در `modals`                                         |
| `login.html`                                | `/login`                         | `login/`؛ فرم در `components`                                                    |
| `signup.html`                               | `/signup`                        | `signup/`                                                                        |
| `airsing.html`                              | `/signup/airline`                | `airline-signup/`                                                                |
| `my-profile.html`                           | `/account/profile`               | `profile/`؛ فرم و آواتار در `components` و تغییر رمز در `modals`                 |
| `my-booking.html`                           | `/account/bookings`              | `bookings/`؛ کارت رزرو در `components`                                           |
| `payment-detail.html`                       | `/account/payments`              | `payments/`                                                                      |
| `travelers.html`                            | `/account/travelers`             | `travelers/`؛ فرم نمایشی در `modals`                                             |
| `settings.html`                             | `/account/settings`              | `settings/`؛ ترجیحات در `components`                                             |
| `delete-account.html`                       | `/account/delete`                | `delete-account/`؛ توضیح محدودیت در `modals`                                     |
| `add-listing.html`                          | `/manage/cities/new`             | `create-city/`؛ فرم در `components`                                              |
| `add-listing-step-02.html`                  | `/manage/airports/new`           | `create-airport/`؛ فرم در `components`                                           |
| `add-listing-step-03.html`                  | `/manage/flights/new`            | `create-flight/`؛ فرم در `components`                                            |

## اجزای مشترک

- `layouts/`: هدر، فوتر، قاب حساب با منوی نقش‌ها و قاب ورود/ثبت‌نام.
- `components/ui/`: اجزای رسمی shadcn-vue؛ `cn` محلی، متن بستن فارسی و جهت مودال متناسب با RTL تنظیم شده‌اند.
- `components/shared/`: ورودی دارای label، انتخاب، تقویم شمسی، بازخورد، کارت بخش، وضعیت async، بارگذاری تصویر و جدول مسافران.
- `components/flights/`: فرم جست‌وجو، کارت و مسیر پرواز و مراحل رزرو.
- `components/auth/RegistrationForm.vue`: فرم مشترک ثبت‌نام با تفاوت‌های واقعی customer و airline.
- `composables/useBookings.ts`: دریافت مشترک رزروهای من و جزئیات مبالغ؛ `useTask.ts`: وضعیت درخواست و خطا و موفقیت.

## تفاوت‌های عمدی نسبت به پیاده‌سازی قدیمی

- تغییر صفحه با Vue Router انجام می‌شود و mountهای متعدد Vue و تغییر مستقیم DOM حذف شده‌اند.
- endpointها و فیلدهای درخواست حفظ شده‌اند؛ خطاها به جای alert در کنار فرم دیده می‌شوند.
- فیلدهای PascalCase/camelCase و آرایه‌های `$values` در لایهٔ HTTP یکسان می‌شوند.
- اطلاعات حساب بین نقش‌ها تفکیک و هنگام خروج، داده‌های حساس رزرو و توکن‌های قبلی پاک می‌شوند.
- به‌جای لیست‌ها، پیام‌های موفقیت و قیمت‌های تقویمی ثابت Theme، دادهٔ واقعی API یا حالت خالی نمایش داده می‌شود.
- فرم ساخت پرواز همچنان ظرفیت ۱۸۰، صندلی آزاد ۱۸۰، قیمت ۵٬۰۰۰٬۰۰۰ ریال و توضیح «پرواز داخلی» ارسال می‌کند.
