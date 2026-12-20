<script setup lang="ts">
import { Plane, LoaderCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import FeedbackMessage from './FeedbackMessage.vue'
defineProps<{
  loading?: boolean
  error?: string
  empty?: boolean
  emptyTitle?: string
  emptyDescription?: string
}>()
defineEmits<{ retry: [] }>()
</script>
<template>
  <div
    v-if="loading"
    class="flex min-h-52 flex-col items-center justify-center gap-4 rounded-xl border bg-card p-8 text-muted-foreground"
    role="status"
  >
    <LoaderCircle class="size-7 animate-spin text-primary" />در حال دریافت اطلاعات…
  </div>
  <div v-else-if="error" class="space-y-4 rounded-xl border bg-card p-6">
    <FeedbackMessage :message="error" /><Button variant="outline" @click="$emit('retry')"
      >تلاش مجدد</Button
    >
  </div>
  <div v-else-if="empty" class="rounded-xl border bg-card px-6 py-14 text-center">
    <Plane class="mx-auto mb-4 size-10 text-primary/50" />
    <h2 class="text-lg font-semibold">{{ emptyTitle || 'اطلاعاتی برای نمایش وجود ندارد' }}</h2>
    <p v-if="emptyDescription" class="mt-3 text-sm text-muted-foreground">{{ emptyDescription }}</p>
    <slot name="empty" />
  </div>
  <slot v-else />
</template>
