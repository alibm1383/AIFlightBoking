<script setup lang="ts">
import { useBookings } from '@/composables/useBookings'
import { date, money } from '@/lib/format'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
const { bookings, task, load, city } = useBookings()
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="جزئیات پرداخت"
      description="مبالغ رزروها بر اساس اطلاعات ثبت‌شده در حساب کاربری"
    /><AsyncState
      :loading="task.pending.value"
      :error="task.error.value"
      :empty="!bookings.length"
      empty-title="اطلاعات پرداختی برای نمایش وجود ندارد"
      @retry="load"
      ><SectionCard title="سوابق مبالغ رزرو"
        ><Table
          ><TableHeader
            ><TableRow
              ><TableHead>شناسه رزرو</TableHead><TableHead>مسیر</TableHead
              ><TableHead>تاریخ</TableHead><TableHead>مبلغ</TableHead></TableRow
            ></TableHeader
          ><TableBody
            ><TableRow v-for="booking in bookings" :key="booking.id"
              ><TableCell>{{ booking.id }}</TableCell
              ><TableCell
                >{{ city(booking, 'source') }} ← {{ city(booking, 'destination') }}</TableCell
              ><TableCell>{{ date(booking.bookingDate) }}</TableCell
              ><TableCell class="whitespace-nowrap font-medium">{{
                money(booking.totalAmount)
              }}</TableCell></TableRow
            ></TableBody
          ></Table
        >
        <p class="mt-5 text-xs leading-7 text-muted-foreground">
          این بخش مطابق Theme از API رزروها استفاده می‌کند؛ سرویس جداگانهٔ تراکنش یا پرداخت در کد
          منبع وجود ندارد.
        </p></SectionCard
      ></AsyncState
    ></AccountLayout
  >
</template>
