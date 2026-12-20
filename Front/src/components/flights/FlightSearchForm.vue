<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { ArrowLeftRight, Minus, Plus, Search, LoaderCircle } from '@lucide/vue'
import { useCatalogStore } from '@/stores/catalog'
import { useTask } from '@/composables/useTask'
import type { SearchParams } from '@/types/domain'
import { number } from '@/lib/format'
import { validateSearch } from '@/lib/validation'
import AppSelect from '@/components/shared/AppSelect.vue'
import DateField from '@/components/shared/DateField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
const model = defineModel<SearchParams>({ required: true })
defineProps<{ loading?: boolean }>()
const emit = defineEmits<{ search: [value: SearchParams] }>()
const catalog = useCatalogStore()
const task = useTask()
const options = computed(() =>
  catalog.airports.map((a) => ({
    value: String(a.id),
    label: `${a.name}${a.iataCode ? ` (${a.iataCode})` : ''}`,
  })),
)
function load() {
  return task.run(() => catalog.loadAirports())
}
onMounted(load)
function submit() {
  task.error.value = validateSearch(model.value)
  if (task.error.value) return
  emit('search', {
    ...model.value,
    originName: catalog.airportName(Number(model.value.originAirportId)),
    destinationName: catalog.airportName(Number(model.value.destinationAirportId)),
  })
}
function swap() {
  ;[model.value.originAirportId, model.value.destinationAirportId] = [
    model.value.destinationAirportId,
    model.value.originAirportId,
  ]
}
</script>
<template>
  <form
    class="space-y-5 rounded-xl border bg-card p-5 text-foreground shadow-sm sm:p-6"
    @submit.prevent="submit"
  >
    <div class="flex items-center gap-2 text-sm font-medium">
      <span class="size-3 rounded-full border-[3px] border-primary" />یک‌طرفه
    </div>
    <div class="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_auto_1fr_1fr_1fr_auto]">
      <AppSelect
        v-model="model.originAirportId"
        label="فرودگاه مبدأ"
        :options="options"
        :disabled="task.pending.value"
        :placeholder="task.pending.value ? 'در حال بارگذاری…' : 'انتخاب مبدأ'"
        required
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        class="hidden self-end xl:flex"
        aria-label="جابه‌جایی مبدأ و مقصد"
        @click="swap"
        ><ArrowLeftRight class="size-4"
      /></Button>
      <AppSelect
        v-model="model.destinationAirportId"
        label="فرودگاه مقصد"
        :options="options"
        :disabled="task.pending.value"
        placeholder="انتخاب مقصد"
        required
      />
      <DateField v-model="model.flightDate" label="تاریخ پرواز" future required />
      <div class="space-y-2">
        <Label>تعداد مسافران</Label>
        <div class="flex h-12 items-center justify-between gap-3 rounded-md border px-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :disabled="model.passengers <= 1"
            aria-label="کاهش تعداد مسافران"
            @click="model.passengers--"
            ><Minus class="size-4" /></Button
          ><span class="whitespace-nowrap text-sm" aria-live="polite"
            >{{ number(model.passengers) }} نفر</span
          ><Button
            type="button"
            variant="ghost"
            size="icon"
            :disabled="model.passengers >= 5"
            aria-label="افزایش تعداد مسافران"
            @click="model.passengers++"
            ><Plus class="size-4"
          /></Button>
        </div>
      </div>
      <Button
        type="submit"
        class="h-12 px-7 sm:col-span-2 xl:col-span-1"
        :disabled="loading || task.pending.value"
        ><LoaderCircle v-if="loading" class="size-4 animate-spin" /><Search
          v-else
          class="size-4"
        />جست‌وجو</Button
      >
    </div>
    <FeedbackMessage :message="task.error.value" /><Button
      v-if="task.error.value && !catalog.airports.length"
      type="button"
      variant="outline"
      size="sm"
      :disabled="task.pending.value"
      @click="load"
      >دریافت دوبارهٔ فرودگاه‌ها</Button
    >
  </form>
</template>
