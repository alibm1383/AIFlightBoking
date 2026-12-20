<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { CalendarIcon } from '@lucide/vue'
import {
  GregorianCalendar,
  PersianCalendar,
  parseDate,
  toCalendar,
  today,
  type DateValue,
} from '@internationalized/date'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { date } from '@/lib/format'
const model = defineModel<string>({ default: '' })
defineProps<{ label: string; future?: boolean; past?: boolean; required?: boolean }>()
const id = useId()
const open = ref(false)
const placeholder = toCalendar(today('Asia/Tehran'), new PersianCalendar())
const value = computed(() => {
  try {
    return model.value
      ? toCalendar(parseDate(model.value.slice(0, 10)), new PersianCalendar())
      : undefined
  } catch {
    return undefined
  }
})
function select(value: DateValue | undefined) {
  if (!value) return
  model.value = toCalendar(value, new GregorianCalendar()).toString().slice(0, 10)
  open.value = false
}
</script>
<template>
  <div class="space-y-2">
    <Label :for="id"
      >{{ label }} <span v-if="required" aria-hidden="true" class="text-destructive">*</span></Label
    >
    <Popover v-model:open="open">
      <PopoverTrigger as-child
        ><Button
          :id="id"
          type="button"
          variant="outline"
          class="h-12 w-full justify-between font-normal"
          :class="!model ? 'text-muted-foreground' : ''"
          ><span>{{ model ? date(`${model}T12:00:00+03:30`) : 'انتخاب تاریخ' }}</span
          ><CalendarIcon class="size-4 text-primary" /></Button
      ></PopoverTrigger>
      <PopoverContent class="w-auto p-0" align="start" dir="rtl"
        ><Calendar
          :model-value="value"
          :default-placeholder="placeholder"
          locale="fa-IR"
          layout="month-and-year"
          :week-starts-on="6"
          :min-value="future ? placeholder : undefined"
          :max-value="past ? placeholder : undefined"
          @update:model-value="select"
      /></PopoverContent>
    </Popover>
  </div>
</template>
