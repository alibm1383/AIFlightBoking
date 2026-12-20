<script setup lang="ts">
import { computed } from 'vue'
import { useBooking } from './useBooking'
import { money } from '@/lib/format'
import { Button } from '@/components/ui/button'
import BookingSteps from '@/components/flights/BookingSteps.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import PassengerForm from './components/PassengerForm.vue'
const {
  flight,
  flightId,
  count,
  passengers,
  maxPassengers,
  total,
  loadTask,
  submitTask,
  load,
  submit,
} = useBooking()
const selectedCount = computed({
  get: () => String(count.value),
  set: (value) => {
    count.value = Number(value)
  },
})
const options = computed(() =>
  Array.from({ length: maxPassengers.value }, (_, i) => ({
    value: String(i + 1),
    label: `${i + 1} نفر`,
  })),
)
</script>
<template>
  <div class="page-container max-w-6xl py-10">
    <BookingSteps :current="2" /><PageHeading
      title="اطلاعات مسافران"
      description="اطلاعات هر مسافر را دقیقاً مطابق مدارک شناسایی وارد کنید."
    /><AsyncState :loading="loadTask.pending.value" :error="loadTask.error.value" @retry="load"
      ><form
        v-if="flight"
        class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
        @submit.prevent="submit"
      >
        <div class="space-y-5">
          <SectionCard title="تعداد مسافران"
            ><AppSelect
              v-model="selectedCount"
              label="تعداد بلیط"
              :options="options"
              :disabled="submitTask.pending.value"
          /></SectionCard>
          <fieldset :disabled="submitTask.pending.value" class="space-y-5">
            <PassengerForm
              v-for="(_, i) in passengers"
              :key="i"
              v-model="passengers[i]!"
              :index="i"
            />
          </fieldset>
          <FeedbackMessage :message="submitTask.error.value" />
        </div>
        <aside class="space-y-5 lg:sticky lg:top-6">
          <SectionCard title="خلاصهٔ رزرو"
            ><dl class="space-y-4 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">شماره پرواز</dt>
                <dd>{{ flight.flightNumber }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">قیمت هر نفر</dt>
                <dd>{{ money(flight.price) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">تعداد مسافران</dt>
                <dd>{{ count }}</dd>
              </div>
              <div class="flex justify-between gap-3 border-t pt-4 font-bold">
                <dt>مبلغ کل</dt>
                <dd class="text-primary">{{ money(total) }}</dd>
              </div>
            </dl>
            <Button type="submit" class="mt-6 h-12 w-full" :disabled="submitTask.pending.value">{{
              submitTask.pending.value ? 'در حال ثبت رزرو…' : 'تأیید و ثبت رزرو'
            }}</Button>
            <p class="mt-3 text-xs leading-6 text-muted-foreground">
              پس از ثبت موفق، رسید رزرو نمایش داده می‌شود.
            </p></SectionCard
          ><Button variant="outline" as-child class="w-full"
            ><RouterLink :to="`/flights/${flightId}`">بازگشت به شرایط سفر</RouterLink></Button
          >
        </aside>
      </form></AsyncState
    >
  </div>
</template>
