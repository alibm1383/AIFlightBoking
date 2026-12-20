<script setup lang="ts">
import { Check } from '@lucide/vue'
defineProps<{ current: number }>()
</script>
<template>
  <ol class="no-print mb-8 flex justify-center gap-6 sm:gap-16" aria-label="مراحل رزرو">
    <li
      v-for="(label, i) in ['شرایط و ضوابط', 'اطلاعات مسافران', 'رسید رزرو']"
      :key="label"
      class="flex flex-col items-center gap-2 text-center text-xs sm:text-sm"
      :class="i + 1 <= current ? 'text-primary' : 'text-muted-foreground'"
      :aria-current="current === i + 1 ? 'step' : undefined"
    >
      <span
        class="flex size-9 items-center justify-center rounded-full"
        :class="i + 1 <= current ? 'bg-primary text-white' : 'border bg-white'"
        ><Check v-if="i + 1 < current" class="size-4" /><span v-else>{{ i + 1 }}</span></span
      >{{ label }}
    </li>
  </ol>
</template>
