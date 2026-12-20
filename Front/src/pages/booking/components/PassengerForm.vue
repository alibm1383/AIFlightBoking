<script setup lang="ts">
import { computed } from 'vue'
import type { Passenger } from '@/types/domain'
import AppField from '@/components/shared/AppField.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import DateField from '@/components/shared/DateField.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import { englishDigits, number } from '@/lib/format'
const model = defineModel<Passenger>({ required: true })
defineProps<{ index: number }>()
const selectedGender = computed({
  get: () =>
    model.value.gender === '' || model.value.gender === null ? '' : String(model.value.gender),
  set: (value) => {
    model.value.gender = value === '' ? '' : Number(value)
  },
})
const nationalCode = computed({
  get: () => model.value.nationalCode,
  set: (value) => {
    model.value.nationalCode = englishDigits(String(value)).replace(/\D/g, '').slice(0, 10)
  },
})
</script>
<template>
  <SectionCard :title="`مسافر ${number(index + 1)}`"
    ><div class="grid gap-5 sm:grid-cols-2">
      <AppField v-model="model.firstName" label="نام" autocomplete="given-name" required /><AppField
        v-model="model.lastName"
        label="نام خانوادگی"
        autocomplete="family-name"
        required
      /><AppField
        v-model="nationalCode"
        label="کد ملی"
        dir="ltr"
        :maxlength="10"
        required
      /><DateField v-model="model.birthDate" label="تاریخ تولد" past required /><AppSelect
        v-model="selectedGender"
        label="جنسیت"
        :options="[
          { value: '0', label: 'مرد' },
          { value: '1', label: 'زن' },
        ]"
        required
      /></div
  ></SectionCard>
</template>
