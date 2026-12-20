<script setup lang="ts">
import { AlertCircle, CircleCheck } from '@lucide/vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
withDefaults(defineProps<{ message?: string; variant?: 'error' | 'success' | 'info' }>(), {
  variant: 'error',
})
</script>
<template>
  <Alert
    v-if="message"
    :variant="variant === 'error' ? 'destructive' : 'default'"
    :class="variant === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : ''"
    :role="variant === 'error' ? 'alert' : 'status'"
  >
    <CircleCheck v-if="variant === 'success'" class="size-4" /><AlertCircle v-else class="size-4" />
    <AlertDescription class="whitespace-pre-line leading-7">{{ message }}</AlertDescription>
  </Alert>
</template>
