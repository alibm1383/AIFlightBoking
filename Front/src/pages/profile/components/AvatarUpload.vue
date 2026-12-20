<script setup lang="ts">
import { ref } from 'vue'
import { UserRound, Upload } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { accountApi } from '@/services/account'
import { assetUrl } from '@/services/http'
import { useTask } from '@/composables/useTask'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
const auth = useAuthStore()
const task = useTask()
const input = ref<HTMLInputElement | null>(null)
async function upload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  await task.run(async () => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      throw new Error('یک تصویر JPG، PNG یا WebP انتخاب کنید.')
    if (file.size > 2 * 1024 * 1024) throw new Error('حداکثر حجم مجاز تصویر ۲ مگابایت است.')
    await accountApi.uploadAvatar(file)
    await auth.loadProfile(true)
    task.success.value = 'تصویر پروفایل به‌روز شد.'
  })
  if (input.value) input.value.value = ''
}
</script>
<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-5">
      <img
        v-if="auth.profile?.imageUrl"
        :src="assetUrl(auth.profile.imageUrl)"
        alt="تصویر پروفایل"
        class="size-20 rounded-full object-cover"
      />
      <div
        v-else
        class="flex size-20 items-center justify-center rounded-full bg-secondary text-primary"
      >
        <UserRound class="size-8" />
      </div>
      <div>
        <Button
          type="button"
          variant="outline"
          :disabled="task.pending.value"
          @click="input?.click()"
          ><Upload class="size-4" />{{
            task.pending.value ? 'در حال بارگذاری…' : 'تغییر تصویر'
          }}</Button
        >
        <p class="mt-2 text-xs text-muted-foreground">JPG، PNG یا WebP؛ حداکثر ۲ مگابایت</p>
      </div>
      <input
        ref="input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="sr-only"
        aria-label="انتخاب تصویر پروفایل"
        @change="upload"
      />
    </div>
    <FeedbackMessage :message="task.error.value" /><FeedbackMessage
      :message="task.success.value"
      variant="success"
    />
  </div>
</template>
