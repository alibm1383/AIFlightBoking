<script setup lang="ts">
import { reactive } from 'vue'
import { accountApi } from '@/services/account'
import { useTask } from '@/composables/useTask'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import AppField from '@/components/shared/AppField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
const open = defineModel<boolean>('open', { default: false })
const task = useTask()
const form = reactive({ current: '', password: '', confirm: '' })
async function submit() {
  await task.run(async () => {
    if (!form.current || form.password.length < 8)
      throw new Error('رمز فعلی و رمز جدید با حداقل ۸ کاراکتر را وارد کنید.')
    if (form.password !== form.confirm) throw new Error('رمز جدید و تکرار آن یکسان نیستند.')
    await accountApi.changePassword({
      CurrentPassword: form.current,
      NewPassword: form.password,
      ConfirmNewPassword: form.confirm,
    })
    form.current = ''
    form.password = ''
    form.confirm = ''
    task.success.value = 'رمز عبور با موفقیت تغییر کرد.'
  })
}
</script>
<template>
  <Dialog v-model:open="open"
    ><DialogContent dir="rtl"
      ><DialogHeader class="text-right"
        ><DialogTitle>تغییر رمز عبور</DialogTitle
        ><DialogDescription
          >برای امنیت حساب، رمز متفاوتی با حداقل ۸ کاراکتر انتخاب کنید.</DialogDescription
        ></DialogHeader
      >
      <form class="space-y-5" @submit.prevent="submit">
        <AppField
          v-model="form.current"
          label="رمز عبور فعلی"
          type="password"
          autocomplete="current-password"
          required
        /><AppField
          v-model="form.password"
          label="رمز عبور جدید"
          type="password"
          autocomplete="new-password"
          required
        /><AppField
          v-model="form.confirm"
          label="تکرار رمز جدید"
          type="password"
          autocomplete="new-password"
          required
        /><FeedbackMessage :message="task.error.value" /><FeedbackMessage
          :message="task.success.value"
          variant="success"
        /><Button type="submit" :disabled="task.pending.value">{{
          task.pending.value ? 'در حال ثبت…' : 'تغییر رمز'
        }}</Button>
      </form></DialogContent
    ></Dialog
  >
</template>
