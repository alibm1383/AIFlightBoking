<script setup lang="ts">
import { computed } from 'vue'
import {
  UserRound,
  Ticket,
  CreditCard,
  UsersRound,
  Settings,
  Trash2,
  Plane,
  MapPin,
  Building2,
  LogOut,
  BadgeCheck,
} from '@lucide/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { assetUrl } from '@/services/http'
import AsyncState from '@/components/shared/AsyncState.vue'
const auth = useAuthStore()
const router = useRouter()
const links = computed(() => [
  { to: '/account/profile', text: 'پروفایل من', icon: UserRound },
  { to: '/account/bookings', text: 'رزروهای من', icon: Ticket },
  { to: '/account/payments', text: 'جزئیات پرداخت', icon: CreditCard },
  { to: '/account/travelers', text: 'مسافران', icon: UsersRound },
  ...(auth.role === 1
    ? [
        { to: '/manage/cities/new', text: 'افزودن شهر', icon: Building2 },
        { to: '/manage/airports/new', text: 'افزودن فرودگاه', icon: MapPin },
      ]
    : []),
  ...(auth.role === 2 ? [{ to: '/manage/flights/new', text: 'افزودن پرواز', icon: Plane }] : []),
  { to: '/account/settings', text: 'تنظیمات', icon: Settings },
  { to: '/account/delete', text: 'حذف پروفایل', icon: Trash2 },
])
function logout() {
  auth.logout()
  void router.push('/login')
}
</script>
<template>
  <div class="page-container py-8 lg:py-12">
    <AsyncState
      :loading="auth.loading && !auth.profile"
      :error="!auth.profile ? auth.error : ''"
      @retry="auth.loadProfile(true)"
      ><div class="grid grid-cols-1 items-start gap-7 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside
          class="no-print min-w-0 overflow-hidden rounded-xl border bg-card lg:sticky lg:top-6"
        >
          <div class="border-b p-6 text-center">
            <img
              v-if="auth.profile?.imageUrl"
              :src="assetUrl(auth.profile.imageUrl)"
              alt="تصویر پروفایل"
              class="mx-auto mb-4 size-20 rounded-full object-cover"
            />
            <div
              v-else
              class="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-secondary text-primary"
            >
              <UserRound class="size-9" />
            </div>
            <h2 class="font-semibold">{{ auth.fullName }}</h2>
            <p class="mt-2 text-xs text-muted-foreground" dir="ltr">
              {{ auth.profile?.phoneNumber }}
            </p>
          </div>
          <nav class="flex overflow-x-auto p-3 lg:flex-col" aria-label="منوی حساب کاربری">
            <RouterLink
              v-for="link in links"
              :key="link.to"
              :to="link.to"
              class="flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm text-muted-foreground hover:bg-accent hover:text-primary"
              active-class="!bg-secondary !font-semibold !text-primary"
              ><component :is="link.icon" class="size-4" />{{ link.text }}</RouterLink
            ><button
              type="button"
              class="flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm text-destructive hover:bg-red-50"
              @click="logout"
            >
              <LogOut class="size-4" />خروج
            </button>
          </nav>
          <div class="hidden space-y-3 border-t p-5 text-xs lg:block">
            <p class="flex justify-between gap-2">
              <span>تأیید ایمیل</span
              ><BadgeCheck
                class="size-4"
                :class="
                  auth.profile?.isEmailVerified ? 'text-emerald-600' : 'text-muted-foreground'
                "
              />
            </p>
            <p class="flex justify-between gap-2">
              <span>تأیید شماره موبایل</span
              ><BadgeCheck
                class="size-4"
                :class="
                  auth.profile?.isPhoneVerified ? 'text-emerald-600' : 'text-muted-foreground'
                "
              />
            </p>
          </div>
        </aside>
        <div class="min-w-0"><slot /></div></div
    ></AsyncState>
  </div>
</template>
