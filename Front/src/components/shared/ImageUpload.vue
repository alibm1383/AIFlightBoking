<script setup lang="ts">
import { onBeforeUnmount, useId, watch, ref } from 'vue'
import { Upload } from '@lucide/vue'
import { Label } from '@/components/ui/label'
const model = defineModel<File | null>({ default: null })
const id = useId()
const preview = ref('')
watch(model, (file) => {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = file ? URL.createObjectURL(file) : ''
})
onBeforeUnmount(() => {
  if (preview.value) URL.revokeObjectURL(preview.value)
})
function select(event: Event) {
  model.value = (event.target as HTMLInputElement).files?.[0] || null
}
</script>
<template>
  <div class="space-y-2">
    <Label :for="id">تصویر <span class="text-destructive">*</span></Label
    ><label
      :for="id"
      class="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/40 p-5 text-center hover:border-primary"
      ><img
        v-if="preview"
        :src="preview"
        alt="پیش‌نمایش تصویر انتخاب‌شده"
        class="h-28 rounded object-contain" /><Upload v-else class="size-6 text-primary" /><span
        class="break-all text-sm"
        >{{ model?.name || 'برای انتخاب تصویر کلیک کنید' }}</span
      ><span class="text-xs text-muted-foreground">JPG، PNG یا WebP</span
      ><input
        :id="id"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="sr-only"
        @change="select"
    /></label>
  </div>
</template>
