<script setup lang="ts">
import { reactive } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import AppField from '@/components/shared/AppField.vue'
import DateField from '@/components/shared/DateField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
const open = defineModel<boolean>('open', { default: false })
const form = reactive({ firstName: '', lastName: '', mobile: '', birthDate: '' })
</script>
<template>
  <Dialog v-model:open="open"
    ><DialogContent dir="rtl"
      ><DialogHeader class="text-right"
        ><DialogTitle>افزودن مسافر جدید</DialogTitle
        ><DialogDescription>فرم مسافر بر اساس قالب Theme</DialogDescription></DialogHeader
      >
      <div class="grid gap-4 sm:grid-cols-2">
        <AppField v-model="form.firstName" label="نام" /><AppField
          v-model="form.lastName"
          label="نام خانوادگی"
        /><AppField v-model="form.mobile" label="شماره موبایل" type="tel" dir="ltr" /><DateField
          v-model="form.birthDate"
          label="تاریخ تولد"
          past
        />
      </div>
      <FeedbackMessage
        variant="info"
        message="در Theme برای ذخیره و بازیابی مسافران دائمی API تعریف نشده است. اطلاعات این فرم ثبت نمی‌شود؛ مسافران رزرو را در مرحلهٔ رزرو وارد کنید."
      /><Button disabled>ذخیرهٔ مسافر؛ نیازمند API</Button></DialogContent
    ></Dialog
  >
</template>
