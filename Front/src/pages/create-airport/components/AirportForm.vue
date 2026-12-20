<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { City } from '@/types/domain'
import { travelApi } from '@/services/travel'
import { useCatalogStore } from '@/stores/catalog'
import { useTask } from '@/composables/useTask'
import AppField from '@/components/shared/AppField.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import ImageUpload from '@/components/shared/ImageUpload.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import { Button } from '@/components/ui/button'
const cities = ref<City[]>([])
const cityId = ref('')
const name = ref('')
const iataCode = ref('')
const image = ref<File | null>(null)
const uploadKey = ref(0)
const loadTask = useTask()
const task = useTask()
const catalog = useCatalogStore()
const options = computed(() => cities.value.map((c) => ({ value: String(c.id), label: c.name })))
async function load() {
  await loadTask.run(async () => {
    cities.value = await travelApi.cities()
  })
}
onMounted(load)
async function submit() {
  await task.run(async () => {
    if (!cityId.value || !name.value.trim()) throw new Error('شهر و نام فرودگاه را وارد کنید.')
    if (!/^[a-zA-Z]{3}$/.test(iataCode.value.trim()))
      throw new Error('کد IATA باید دقیقاً ۳ حرف انگلیسی باشد.')
    if (!image.value || !['image/jpeg', 'image/png', 'image/webp'].includes(image.value.type))
      throw new Error('یک تصویر معتبر برای فرودگاه انتخاب کنید.')
    const body = new FormData()
    body.append('CityId', cityId.value)
    body.append('Name', name.value.trim())
    body.append('IataCode', iataCode.value.trim().toUpperCase())
    body.append('Image', image.value)
    await travelApi.createAirport(body)
    catalog.airports = []
    cityId.value = ''
    name.value = ''
    iataCode.value = ''
    image.value = null
    uploadKey.value++
    task.success.value = 'فرودگاه با موفقیت ثبت شد.'
  })
}
</script>
<template>
  <AsyncState :loading="loadTask.pending.value" :error="loadTask.error.value" @retry="load"
    ><form class="space-y-6" @submit.prevent="submit">
      <fieldset :disabled="task.pending.value" class="space-y-5">
        <AppSelect v-model="cityId" label="شهر" :options="options" required /><AppField
          v-model="name"
          label="نام فرودگاه"
          required
        /><AppField
          v-model="iataCode"
          label="کد IATA"
          placeholder="THR"
          dir="ltr"
          :maxlength="3"
          required
        /><ImageUpload :key="uploadKey" v-model="image" />
      </fieldset>
      <FeedbackMessage :message="task.error.value" /><FeedbackMessage
        :message="task.success.value"
        variant="success"
      /><Button type="submit" :disabled="task.pending.value || !cities.length">{{
        task.pending.value ? 'در حال ثبت…' : 'ثبت فرودگاه'
      }}</Button>
      <p v-if="!cities.length" class="text-sm text-muted-foreground">ابتدا یک شهر ثبت کنید.</p>
    </form></AsyncState
  >
</template>
