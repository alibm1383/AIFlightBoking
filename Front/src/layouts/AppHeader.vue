<script setup lang="ts">
import { ref } from 'vue'
import { Menu, Plane, UserRound, LogOut, ChevronDown } from '@lucide/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { assetUrl } from '@/services/http'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet'
const auth = useAuthStore()
const router = useRouter()
const mobileOpen = ref(false)
function logout() {
  auth.logout()
  void router.push('/login')
}
</script>
<template>
  <header class="no-print relative z-30 border-b bg-white">
    <div class="page-container flex h-20 items-center justify-between gap-5">
      <div class="flex items-center gap-8">
        <RouterLink to="/" aria-label="صفحه اصلی پرواز هوشمند"
          ><img
            src="/assets/img/brand.svg"
            alt="AI Flight Booking"
            class="h-9 w-auto max-w-32 object-contain"
        /></RouterLink>
        <nav class="hidden items-center gap-7 text-sm md:flex" aria-label="منوی اصلی">
          <RouterLink
            to="/"
            class="py-3 hover:text-primary"
            exact-active-class="font-semibold text-primary"
            >صفحه اصلی</RouterLink
          ><RouterLink
            to="/flights"
            class="flex items-center gap-2 py-3 hover:text-primary"
            active-class="text-primary"
            ><Plane class="size-4" />پروازها</RouterLink
          ><RouterLink to="/account/bookings" class="py-3 hover:text-primary"
            >بلیط‌های من</RouterLink
          >
        </nav>
      </div>
      <div class="flex items-center gap-2 sm:gap-4">
        <span class="hidden text-xs text-muted-foreground lg:block"
          >فارسی <span class="mx-2 text-border">|</span> ریال</span
        >
        <DropdownMenu v-if="auth.isLoggedIn"
          ><DropdownMenuTrigger as-child
            ><Button variant="ghost" class="gap-2"
              ><img
                v-if="auth.profile?.imageUrl"
                :src="assetUrl(auth.profile.imageUrl)"
                alt=""
                class="size-8 rounded-full object-cover" /><UserRound v-else class="size-5" /><span
                class="hidden max-w-32 truncate sm:inline"
                >{{ auth.fullName }}</span
              ><ChevronDown class="size-3" /></Button></DropdownMenuTrigger
          ><DropdownMenuContent align="end" dir="rtl" class="w-52"
            ><DropdownMenuLabel>حساب کاربری</DropdownMenuLabel
            ><DropdownMenuSeparator /><DropdownMenuItem as-child
              ><RouterLink to="/account/profile">پروفایل من</RouterLink></DropdownMenuItem
            ><DropdownMenuItem as-child
              ><RouterLink to="/account/bookings">رزروهای من</RouterLink></DropdownMenuItem
            ><DropdownMenuItem v-if="auth.role === 2" as-child
              ><RouterLink to="/manage/flights/new">افزودن پرواز</RouterLink></DropdownMenuItem
            ><DropdownMenuItem v-if="auth.role === 1" as-child
              ><RouterLink to="/manage/cities/new">افزودن شهر</RouterLink></DropdownMenuItem
            ><DropdownMenuSeparator /><DropdownMenuItem class="text-destructive" @select="logout"
              ><LogOut class="size-4" />خروج از حساب</DropdownMenuItem
            ></DropdownMenuContent
          ></DropdownMenu
        >
        <Button v-else as-child class="h-10"
          ><RouterLink to="/login"><UserRound class="size-4" />ورود / ثبت‌نام</RouterLink></Button
        >
        <Sheet v-model:open="mobileOpen"
          ><SheetTrigger as-child
            ><Button variant="ghost" size="icon" class="md:hidden" aria-label="باز کردن منو"
              ><Menu class="size-5" /></Button></SheetTrigger
          ><SheetContent side="right" dir="rtl" class="w-80"
            ><SheetHeader class="text-right"
              ><SheetTitle>پرواز هوشمند</SheetTitle
              ><SheetDescription>جست‌وجو و رزرو بلیط هواپیما</SheetDescription></SheetHeader
            >
            <nav class="flex flex-col gap-2 p-5">
              <RouterLink
                v-for="link in [
                  { to: '/', text: 'صفحه اصلی' },
                  { to: '/flights', text: 'پروازها' },
                  { to: '/account/profile', text: 'حساب کاربری' },
                  { to: '/account/bookings', text: 'بلیط‌های من' },
                  { to: '/signup/airline', text: 'ثبت‌نام شرکت هواپیمایی' },
                ]"
                :key="link.to"
                :to="link.to"
                class="rounded-lg px-4 py-3 text-sm hover:bg-accent"
                @click="mobileOpen = false"
                >{{ link.text }}</RouterLink
              >
            </nav></SheetContent
          ></Sheet
        >
      </div>
    </div>
  </header>
</template>
