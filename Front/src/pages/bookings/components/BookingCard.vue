<script setup lang="ts">
import type { Booking } from '@/types/domain'
import { date, money } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
defineProps<{ booking: Booking; source: string; destination: string; loading?: boolean }>()
defineEmits<{ ticket: [booking: Booking] }>()
</script>
<template>
  <article class="rounded-xl border bg-card p-5">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
      <h2 class="font-semibold">
        {{ source }} <span class="mx-2 text-muted-foreground">←</span> {{ destination }}
      </h2>
      <Badge variant="secondary">رزرو {{ booking.id }}</Badge>
    </div>
    <dl class="grid gap-5 py-5 text-sm sm:grid-cols-3">
      <div>
        <dt class="mb-2 text-xs text-muted-foreground">شماره پرواز</dt>
        <dd>
          {{ booking.flightNumber || booking.flight?.flightNumber || booking.pnrCode || '—' }}
        </dd>
      </div>
      <div>
        <dt class="mb-2 text-xs text-muted-foreground">تاریخ رزرو</dt>
        <dd>{{ date(booking.bookingDate) }}</dd>
      </div>
      <div>
        <dt class="mb-2 text-xs text-muted-foreground">مبلغ کل</dt>
        <dd class="font-semibold text-primary">{{ money(booking.totalAmount) }}</dd>
      </div>
    </dl>
    <div class="flex items-center justify-between gap-3">
      <span class="text-xs text-muted-foreground">{{
        booking.status != null ? `وضعیت: ${booking.status}` : 'وضعیت در پاسخ سرویس مشخص نشده است'
      }}</span><Button variant="outline" :disabled="loading" @click="$emit('ticket', booking)">{{
        loading ? 'در حال دریافت…' : 'مشاهده و چاپ بلیط'
      }}</Button>
    </div>
  </article>
</template>
