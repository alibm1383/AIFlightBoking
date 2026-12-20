<script setup lang="ts">
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTask } from '@/composables/useTask'
import { validPhone } from '@/lib/validation'
import { englishDigits } from '@/lib/format'
import AppField from '@/components/shared/AppField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
const form = reactive({ mobile: '', password: '' })
const auth = useAuthStore()
const task = useTask()
const route = useRoute()
const router = useRouter()
async function submit() {
  await task.run(async () => {
    if (!validPhone(form.mobile)) throw new Error('شماره موبایل معتبر نیست. مثال: 09123456789')
    if (form.password.length < 8) throw new Error('رمز عبور باید حداقل ۸ کاراکتر باشد.')
    await auth.login(englishDigits(form.mobile), form.password)
    const redirect =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/') &&
      !route.query.redirect.startsWith('//')
        ? route.query.redirect
        : '/'
    await router.push(redirect)
  })
}
</script>
<template>
  <form class="space-y-5" @submit.prevent="submit">
    <AppField
      v-model="form.mobile"
      label="شماره موبایل"
      type="tel"
      autocomplete="username"
      placeholder="09123456789"
      dir="ltr"
      :maxlength="11"
      required
    /><AppField
      v-model="form.password"
      label="رمز عبور"
      type="password"
      autocomplete="current-password"
      required
    /><FeedbackMessage :message="task.error.value" /><Button
      type="submit"
      class="h-12 w-full"
      :disabled="task.pending.value"
      >{{ task.pending.value ? 'در حال ورود…' : 'ورود به حساب کاربری' }}</Button
    >
    <p class="text-center text-sm text-muted-foreground">
      حساب کاربری ندارید؟
      <RouterLink to="/signup" class="font-semibold text-primary">ثبت‌نام کنید</RouterLink>
    </p>
  </form>
</template>
