<script setup lang="ts">
import { useId } from 'vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
const model = defineModel<string | number>({ default: '' })
withDefaults(
  defineProps<{
    label: string
    type?: string
    required?: boolean
    hint?: string
    error?: string
    placeholder?: string
    disabled?: boolean
    autocomplete?: string
    min?: string | number
    max?: string | number
    maxlength?: number
    dir?: 'rtl' | 'ltr'
  }>(),
  { type: 'text' },
)
const id = useId()
</script>
<template>
  <div class="space-y-2">
    <Label :for="id"
      >{{ label }} <span v-if="required" class="text-destructive" aria-hidden="true">*</span></Label
    >
    <Input
      :id="id"
      v-model="model"
      :type="type"
      :required="required"
      :disabled="disabled"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :min="min"
      :max="max"
      :maxlength="maxlength"
      :dir="dir"
      :aria-invalid="!!error"
      :aria-describedby="hint || error ? `${id}-help` : undefined"
      class="h-12"
    />
    <p
      v-if="hint || error"
      :id="`${id}-help`"
      class="text-xs leading-6"
      :class="error ? 'text-destructive' : 'text-muted-foreground'"
    >
      {{ error || hint }}
    </p>
  </div>
</template>
