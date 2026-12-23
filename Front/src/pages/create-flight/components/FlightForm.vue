<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue'
import { travelApi } from '@/services/travel'
import { useCatalogStore } from '@/stores/catalog'
import { useTask } from '@/composables/useTask'
import AppField from '@/components/shared/AppField.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import { Button } from '@/components/ui/button'
const catalog = useCatalogStore()
const task = useTask()
const loadTask = useTask()
const form = reactive({ origin: '', destination: '', departure: '', arrival: '', flightNumber: '' })
const options = computed(() =>
  catalog.airports.map((a) => ({ value: String(a.id), label: a.name })),
)
function load() {
  return loadTask.run(() => catalog.loadAirports())
}
onMounted(load)
async function submit() {
  await task.run(async () => {
    if (
      !form.origin ||
      !form.destination ||
      !form.departure ||
      !form.arrival ||
      !form.flightNumber.trim()
    )
      throw new Error('همهٔ مشخصات پرواز را تکمیل کنید.')
    if (form.origin === form.destination) throw new Error('فرودگاه مبدأ و مقصد باید متفاوت باشند.')
    if (new Date(form.arrival) <= new Date(form.departure))
      throw new Error('زمان فرود باید بعد از زمان پرواز باشد.')
    await travelApi.createFlight({
      sourceId: Number(form.origin),
      destinationId: Number(form.destination),
      departureTime: new Date(`${form.departure}:00+03:30`).toISOString(),
      arrivalTime: new Date(`${form.arrival}:00+03:30`).toISOString(),
      flightNumber: form.flightNumber.trim(),
      capacity: 180,
      price: 5000000,
      description: 'پرواز داخلی',
    })
    Object.assign(form, {
      origin: '',
      destination: '',
      departure: '',
      arrival: '',
      flightNumber: '',
    })
    task.success.value = 'پرواز با موفقیت ثبت شد.'
  })
}
</script>
<template>
  <AsyncState :loading="loadTask.pending.value" :error="loadTask.error.value" @retry="load"
    ><form class="space-y-6" @submit.prevent="submit">
      <fieldset :disabled="task.pending.value" class="grid gap-5 sm:grid-cols-2">
        <AppSelect
          v-model="form.origin"
          label="فرودگاه مبدأ"
          :options="options"
          required
        /><AppSelect
          v-model="form.destination"
          label="فرودگاه مقصد"
          :options="options"
          required
        /><AppField
          v-model="form.departure"
          label="زمان پرواز"
          type="datetime-local"
          hint="تاریخ میلادی و ساعت تهران"
          required
        /><AppField
          v-model="form.arrival"
          label="زمان فرود"
          type="datetime-local"
          hint="تاریخ میلادی و ساعت تهران"
          required
        /><AppField v-model="form.flightNumber" label="شماره پرواز" dir="ltr" required />
      </fieldset>
      <div class="rounded-lg bg-muted p-4 text-xs leading-8 text-muted-foreground">
        مقادیر پیش‌فرض پرواز: ظرفیت ۱۸۰ نفر، قیمت ۵٬۰۰۰٬۰۰۰ ریال و توضیح «پرواز داخلی». شناسهٔ شرکت
        از توکن حساب گرفته می‌شود.
      </div>
      <FeedbackMessage :message="task.error.value" /><FeedbackMessage
        :message="task.success.value"
        variant="success"
      /><Button type="submit" :disabled="task.pending.value">{{
        task.pending.value ? 'در حال ثبت…' : 'ثبت پرواز'
      }}</Button>
    </form></AsyncState
  >
</template>
