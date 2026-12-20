import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    alias: ['/home-flight.html', '/home-flight (3).html'],
    name: 'home',
    component: () => import('@/pages/home/HomePage.vue'),
    meta: { title: 'جست‌وجو و رزرو پرواز' },
  },
  {
    path: '/login',
    alias: '/login.html',
    component: () => import('@/pages/login/LoginPage.vue'),
    meta: { title: 'ورود' },
  },
  {
    path: '/signup',
    alias: '/signup.html',
    component: () => import('@/pages/signup/SignupPage.vue'),
    meta: { title: 'ثبت‌نام مسافر' },
  },
  {
    path: '/signup/airline',
    alias: '/airsing.html',
    component: () => import('@/pages/airline-signup/AirlineSignupPage.vue'),
    meta: { title: 'ثبت‌نام شرکت هواپیمایی' },
  },
  {
    path: '/flights',
    alias: '/flight-list-01.html',
    component: () => import('@/pages/flights/FlightsPage.vue'),
    meta: { title: 'نتایج پرواز' },
  },
  {
    path: '/flights/:id',
    component: () => import('@/pages/flight-detail/FlightDetailPage.vue'),
    meta: { title: 'جزئیات پرواز' },
  },
  {
    path: '/booking/:id(\\d+)',
    component: () => import('@/pages/booking/BookingPage.vue'),
    meta: { title: 'اطلاعات مسافران', auth: true },
  },
  {
    path: '/booking/success',
    alias: '/bookingpage-success.html',
    component: () => import('@/pages/booking-success/BookingSuccessPage.vue'),
    meta: { title: 'رسید رزرو', auth: true },
  },
  {
    path: '/account/profile',
    alias: '/my-profile.html',
    component: () => import('@/pages/profile/ProfilePage.vue'),
    meta: { title: 'پروفایل من', auth: true },
  },
  {
    path: '/account/bookings',
    alias: '/my-booking.html',
    component: () => import('@/pages/bookings/BookingsPage.vue'),
    meta: { title: 'رزروهای من', auth: true },
  },
  {
    path: '/account/payments',
    alias: '/payment-detail.html',
    component: () => import('@/pages/payments/PaymentsPage.vue'),
    meta: { title: 'جزئیات پرداخت', auth: true },
  },
  {
    path: '/account/travelers',
    alias: '/travelers.html',
    component: () => import('@/pages/travelers/TravelersPage.vue'),
    meta: { title: 'مسافران', auth: true },
  },
  {
    path: '/account/settings',
    alias: '/settings.html',
    component: () => import('@/pages/settings/SettingsPage.vue'),
    meta: { title: 'تنظیمات', auth: true },
  },
  {
    path: '/account/delete',
    alias: '/delete-account.html',
    component: () => import('@/pages/delete-account/DeleteAccountPage.vue'),
    meta: { title: 'حذف پروفایل', auth: true },
  },
  {
    path: '/manage/cities/new',
    alias: '/add-listing.html',
    component: () => import('@/pages/create-city/CreateCityPage.vue'),
    meta: { title: 'افزودن شهر', auth: true, roles: [1] },
  },
  {
    path: '/manage/airports/new',
    alias: '/add-listing-step-02.html',
    component: () => import('@/pages/create-airport/CreateAirportPage.vue'),
    meta: { title: 'افزودن فرودگاه', auth: true, roles: [1] },
  },
  {
    path: '/manage/flights/new',
    alias: '/add-listing-step-03.html',
    component: () => import('@/pages/create-flight/CreateFlightPage.vue'),
    meta: { title: 'افزودن پرواز', auth: true, roles: [2] },
  },
  {
    path: '/manage/flights/:id/passengers',
    component: () => import('@/pages/flight-passengers/FlightPassengersPage.vue'),
    meta: { title: 'مسافران پرواز', auth: true, roles: [2] },
  },
  {
    path: '/booking-page.html',
    redirect: (to) =>
      `/flights/${Number(to.query.flightId || sessionStorage.getItem('selectedFlightId')) || 0}`,
  },
  {
    path: '/bookingpage-02.html',
    redirect: (to) =>
      `/booking/${Number(to.query.flightId || sessionStorage.getItem('selectedFlightId')) || 0}`,
  },
  {
    path: '/flight-list-02.html',
    redirect: () =>
      `/manage/flights/${Number(sessionStorage.getItem('selectedFlightId')) || 0}/passengers`,
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/pages/not-found/NotFoundPage.vue'),
    meta: { title: 'صفحه پیدا نشد' },
  },
]
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (_to, _from, saved) => saved || { top: 0 },
})
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  auth.checkSession()
  if (auth.isLoggedIn) await auth.loadProfile()
  if (to.meta.auth && !auth.isLoggedIn) return { path: '/login', query: { redirect: to.fullPath } }
  const roles = to.meta.roles as number[] | undefined
  if (roles && auth.profile && !roles.includes(auth.role || 0)) return '/account/profile'
})
router.afterEach((to) => {
  document.title = `${String(to.meta.title || 'پرواز هوشمند')} | AI Flight Booking`
})
