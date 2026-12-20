<script setup lang="ts">
import { useId } from 'vue'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
const model = defineModel<string>({ default: '' })
withDefaults(
  defineProps<{
    label: string
    options: { value: string; label: string }[]
    placeholder?: string
    disabled?: boolean
    required?: boolean
  }>(),
  { placeholder: 'انتخاب کنید' },
)
const id = useId()
</script>
<template>
  <div class="min-w-0 space-y-2">
    <Label :for="id"
      >{{ label }} <span v-if="required" class="text-destructive" aria-hidden="true">*</span></Label
    >
    <Select v-model="model" dir="rtl" :disabled="disabled" :required="required">
      <SelectTrigger :id="id" class="h-12 w-full"
        ><SelectValue :placeholder="placeholder"
      /></SelectTrigger>
      <SelectContent
        ><SelectItem v-for="option in options" :key="option.value" :value="option.value">{{
          option.label
        }}</SelectItem></SelectContent
      >
    </Select>
  </div>
</template>
