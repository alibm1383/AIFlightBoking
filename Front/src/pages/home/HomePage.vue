<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ShieldCheck, Clock3, Ticket } from '@lucide/vue'
import FlightSearchForm from '@/components/flights/FlightSearchForm.vue'
import { useBookingStore } from '@/stores/booking'
import type { SearchParams } from '@/types/domain'
const booking = useBookingStore()
const search = ref({ ...booking.search })
const router = useRouter()
function submit(value: SearchParams) {
  booking.saveSearch(value)
  void router.push('/flights')
}
</script>
<template>
  <section class="relative isolate flex min-h-[570px] items-center bg-slate-900 py-16 sm:py-24">
    <img
      src="/assets/img/banner-flight.jpg"
      alt=""
      class="absolute inset-0 -z-20 size-full object-cover"
      fetchpriority="high"
    />
    <div class="absolute inset-0 -z-10 bg-slate-950/60" />
    <div class="page-container">
      <div class="mx-auto mb-10 max-w-3xl text-center text-white">
        <span
          class="mb-5 inline-block rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs"
          >سفر بعدی‌تان از اینجا شروع می‌شود</span
        >
        <h1 class="text-3xl font-bold leading-relaxed sm:text-4xl sm:leading-relaxed">
          مقایسه و رزرو پروازهای ارزان
        </h1>
        <p class="mt-4 text-sm leading-8 text-white/85 sm:text-base">
          بهترین خطوط هوایی را مقایسه کنید و پرواز مناسب را در چند دقیقه رزرو کنید؛ سریع، آسان و
          ایمن.
        </p>
      </div>
      <FlightSearchForm v-model="search" @search="submit" />
    </div>
  </section>
  <section class="page-container grid gap-8 py-12 sm:grid-cols-3">
    <div
      v-for="item in [
        {
          icon: ShieldCheck,
          title: 'رزرو آسان و مطمئن',
          text: 'اطلاعات پرواز و مسافران را پیش از ثبت رزرو بررسی کنید.',
        },
        {
          icon: Clock3,
          title: 'انتخابی متناسب با سفر شما',
          text: 'پروازها را بر اساس مسیر، تاریخ و قیمت بررسی کنید.',
        },
        {
          icon: Ticket,
          title: 'بلیط همیشه در دسترس',
          text: 'رزروهای خود را در حساب کاربری مشاهده و چاپ کنید.',
        },
      ]"
      :key="item.title"
      class="flex items-start gap-4"
    >
      <div class="rounded-xl bg-secondary p-3 text-primary">
        <component :is="item.icon" class="size-6" />
      </div>
      <div>
        <h2 class="text-sm font-semibold">{{ item.title }}</h2>
        <p class="mt-2 text-xs leading-7 text-muted-foreground">{{ item.text }}</p>
      </div>
    </div>
  </section>
</template>
