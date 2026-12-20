<script setup lang="ts">
import { reactive } from 'vue'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import SectionCard from '@/components/shared/SectionCard.vue'
const newsletters = reactive([
  { id: 'daily', label: 'به‌روزرسانی روزانه', checked: false },
  { id: 'events', label: 'ثبت رویداد جدید', checked: true },
  { id: 'fortnight', label: 'دوهفته یک‌بار', checked: true },
])
const notifications = reactive([
  { id: 'mobile', label: 'اعلان موبایل', checked: true },
  { id: 'desktop', label: 'اعلان کامپیوتر', checked: true },
  { id: 'email', label: 'اعلان ایمیل', checked: false },
  { id: 'account', label: 'اعلان حساب کاربری', checked: true },
  { id: 'devices', label: 'نمایش دستگاه‌های متصل', checked: false },
])
</script>
<template>
  <SectionCard
    title="تنظیمات اعلان‌ها"
    description="این انتخاب‌ها فقط پیش‌نمایش رابط هستند و در سرور ذخیره نمی‌شوند."
    ><fieldset class="space-y-3">
      <legend class="mb-4 text-sm font-semibold">خبرنامه</legend>
      <div v-for="item in newsletters" :key="item.id" class="flex items-center gap-3">
        <Checkbox :id="`news-${item.id}`" v-model="item.checked" /><Label
          :for="`news-${item.id}`"
          >{{ item.label }}</Label
        >
      </div>
    </fieldset>
    <div class="mt-6 divide-y border-t">
      <div
        v-for="item in notifications"
        :key="item.id"
        class="flex items-center justify-between gap-5 py-5"
      >
        <Label :for="`notify-${item.id}`" class="leading-7">{{ item.label }}</Label><Switch
          :id="`notify-${item.id}`"
          v-model="item.checked"
        />
      </div></div
  ></SectionCard>
</template>
