<script setup lang="ts">
import { ref } from 'vue'
import { CircleCheck } from '@lucide/vue'
import { useBookingStore } from '@/stores/booking'
import { date, money } from '@/lib/format'
import { Button } from '@/components/ui/button'
import BookingSteps from '@/components/flights/BookingSteps.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import PassengerTable from '@/components/shared/PassengerTable.vue'
import TicketDialog from './modals/TicketDialog.vue'
const store = useBookingStore()
const open = ref(false)
</script>
<template>
  <div class="page-container max-w-5xl py-10">
    <BookingSteps :current="3" /><AsyncState
      :empty="!store.completed"
      empty-title="اطلاعات رزرو در دسترس نیست"
      empty-description="برای مشاهدهٔ رسید، ابتدا رزرو خود را ثبت کنید یا از حساب کاربری آن را انتخاب کنید."
      ><template #empty
        ><Button as-child class="mt-5"
          ><RouterLink to="/account/bookings">رزروهای من</RouterLink></Button
        ></template
      ><template v-if="store.completed"
        ><div class="mb-7 rounded-xl border border-emerald-200 bg-emerald-50 p-7 text-center">
          <CircleCheck class="mx-auto mb-4 size-12 text-emerald-600" />
          <h1 class="text-xl font-bold text-emerald-800">اطلاعات رزرو شما آماده است</h1>
          <p class="mt-3 text-sm text-emerald-800">
            رسید رزرو و مشخصات مسافران را در ادامه بررسی کنید.
          </p>
        </div>
        <div class="space-y-6">
          <SectionCard title="خلاصهٔ رزرو"
            ><dl class="grid gap-5 text-sm sm:grid-cols-3">
              <div>
                <dt class="mb-2 text-muted-foreground">شماره پرواز</dt>
                <dd>{{ store.completed.flightNumber }}</dd>
              </div>
              <div>
                <dt class="mb-2 text-muted-foreground">زمان ثبت</dt>
                <dd>{{ date(store.completed.completedAt, true) }}</dd>
              </div>
              <div>
                <dt class="mb-2 text-muted-foreground">مبلغ کل</dt>
                <dd class="font-bold text-primary">{{ money(store.completed.totalAmount) }}</dd>
              </div>
            </dl></SectionCard
          ><SectionCard title="مشخصات مسافران"
            ><PassengerTable :passengers="store.completed.passengers"
          /></SectionCard>
          <div class="flex flex-wrap justify-between gap-4">
            <Button variant="outline" as-child
              ><RouterLink to="/account/bookings">رزروهای من</RouterLink></Button
            ><Button @click="open = true">مشاهده و دانلود بلیط</Button>
          </div>
        </div>
        <TicketDialog v-model:open="open" :booking="store.completed" /></template
    ></AsyncState>
  </div>
</template>
