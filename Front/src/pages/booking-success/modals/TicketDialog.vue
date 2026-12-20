<script setup lang="ts">
import type { CompletedBooking } from '@/types/domain'
import { date, money, number } from '@/lib/format'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import PassengerTable from '@/components/shared/PassengerTable.vue'
const open = defineModel<boolean>('open', { default: false })
defineProps<{ booking: CompletedBooking }>()
function print() {
  window.print()
}
</script>
<template>
  <Dialog v-model:open="open"
    ><DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-3xl" dir="rtl"
      ><DialogHeader class="text-right"
        ><DialogTitle>جزئیات بلیط و رسید رزرو</DialogTitle
        ><DialogDescription
          >چاپ یا ذخیرهٔ نسخهٔ PDF از طریق پنجرهٔ چاپ مرورگر</DialogDescription
        ></DialogHeader
      >
      <div class="print-ticket space-y-6">
        <div class="flex flex-wrap justify-between gap-4 border-b pb-5">
          <img src="/assets/img/brand.svg" alt="AI Flight Booking" class="h-8 object-contain" />
          <p class="text-xs text-muted-foreground">
            تاریخ ثبت: {{ date(booking.completedAt, true) }}
          </p>
        </div>
        <dl class="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt class="mb-2 text-muted-foreground">شماره پرواز</dt>
            <dd class="font-semibold">{{ booking.flightNumber }}</dd>
          </div>
          <div>
            <dt class="mb-2 text-muted-foreground">تعداد مسافران</dt>
            <dd>{{ number(booking.passengerCount) }} نفر</dd>
          </div>
          <div>
            <dt class="mb-2 text-muted-foreground">مبلغ کل</dt>
            <dd class="font-bold text-primary">{{ money(booking.totalAmount) }}</dd>
          </div>
        </dl>
        <PassengerTable :passengers="booking.passengers" />
      </div>
      <Button class="no-print mt-4" @click="print">چاپ یا ذخیره PDF</Button></DialogContent
    ></Dialog
  >
</template>
