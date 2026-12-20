<script setup lang="ts">
import { ref } from 'vue'
import { travelApi } from '@/services/travel'
import { useTask } from '@/composables/useTask'
import AppField from '@/components/shared/AppField.vue'
import ImageUpload from '@/components/shared/ImageUpload.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
const name = ref('')
const image = ref<File | null>(null)
const task = useTask()
const uploadKey = ref(0)
async function submit() {
  await task.run(async () => {
    if (name.value.trim().length < 2) throw new Error('نام شهر باید حداقل ۲ کاراکتر باشد.')
    if (!image.value || !['image/jpeg', 'image/png', 'image/webp'].includes(image.value.type))
      throw new Error('یک تصویر معتبر برای شهر انتخاب کنید.')
    const body = new FormData()
    body.append('Name', name.value.trim())
    body.append('Image', image.value)
    await travelApi.createCity(body)
    name.value = ''
    image.value = null
    uploadKey.value++
    task.success.value = 'شهر با موفقیت ثبت شد.'
  })
}
</script>
<template>
  <form class="space-y-6" @submit.prevent="submit">
    <fieldset :disabled="task.pending.value" class="space-y-6">
      <AppField v-model="name" label="نام شهر" placeholder="مثلاً تهران" required /><ImageUpload
        :key="uploadKey"
        v-model="image"
      />
    </fieldset>
    <FeedbackMessage :message="task.error.value" /><FeedbackMessage
      :message="task.success.value"
      variant="success"
    /><Button type="submit" :disabled="task.pending.value">{{
      task.pending.value ? 'در حال ثبت…' : 'ثبت شهر'
    }}</Button>
  </form>
</template>
