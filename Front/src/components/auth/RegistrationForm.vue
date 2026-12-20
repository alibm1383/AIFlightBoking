<script setup lang="ts">
import { reactive, ref } from 'vue'
import { accountApi } from '@/services/account'
import { useTask } from '@/composables/useTask'
import { validEmail, validPhone } from '@/lib/validation'
import { englishDigits } from '@/lib/format'
import AppField from '@/components/shared/AppField.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import DateField from '@/components/shared/DateField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
const props = defineProps<{ role: 'customer' | 'airline' }>()
const form = reactive({
  firstName: '',
  lastName: '',
  companyName: '',
  phone: '',
  email: '',
  birthDate: '',
  gender: '',
  password: '',
  confirm: '',
})
const task = useTask()
const registered = ref(false)
async function submit() {
  await task.run(async () => {
    const airline = props.role === 'airline'
    if (
      airline
        ? form.companyName.trim().length < 3
        : form.firstName.trim().length < 2 || form.lastName.trim().length < 2
    )
      throw new Error(
        airline
          ? 'نام شرکت باید حداقل ۳ کاراکتر باشد.'
          : 'نام و نام خانوادگی باید حداقل ۲ کاراکتر باشند.',
      )
    if (!validPhone(form.phone)) throw new Error('شماره موبایل باید ۱۱ رقم باشد و با 09 شروع شود.')
    if ((!airline || form.email) && !validEmail(form.email))
      throw new Error('آدرس ایمیل معتبر وارد کنید.')
    if (form.password.length < 8) throw new Error('رمز عبور باید حداقل ۸ کاراکتر باشد.')
    if (form.password !== form.confirm) throw new Error('رمز عبور و تکرار آن یکسان نیستند.')
    const body = airline
      ? {
          CompanyName: form.companyName.trim(),
          PhoneNumber: englishDigits(form.phone),
          Password: form.password,
          ...(form.email ? { Email: form.email.trim() } : {}),
        }
      : {
          FirstName: form.firstName.trim(),
          LastName: form.lastName.trim(),
          PhoneNumber: englishDigits(form.phone),
          Email: form.email.trim(),
          BirthDate: form.birthDate || null,
          Gender: form.gender === '' ? null : Number(form.gender),
          Password: form.password,
        }
    await accountApi.register(props.role, body)
    registered.value = true
    form.password = ''
    form.confirm = ''
  })
}
</script>
<template>
  <div v-if="registered" class="space-y-5">
    <FeedbackMessage
      variant="success"
      message="ثبت‌نام با موفقیت انجام شد. اکنون وارد حساب خود شوید."
    /><Button as-child class="h-12 w-full"
      ><RouterLink to="/login">ورود به حساب</RouterLink></Button
    >
  </div>
  <form v-else class="space-y-5" @submit.prevent="submit">
    <AppField
      v-if="role === 'airline'"
      v-model="form.companyName"
      label="نام شرکت هواپیمایی"
      required
    />
    <div v-else class="grid gap-4 sm:grid-cols-2">
      <AppField v-model="form.firstName" label="نام" autocomplete="given-name" required /><AppField
        v-model="form.lastName"
        label="نام خانوادگی"
        autocomplete="family-name"
        required
      />
    </div>
    <AppField
      v-model="form.phone"
      label="شماره موبایل"
      type="tel"
      autocomplete="tel"
      dir="ltr"
      :maxlength="11"
      required
    /><AppField
      v-model="form.email"
      label="ایمیل"
      type="email"
      autocomplete="email"
      dir="ltr"
      :required="role === 'customer'"
    />
    <div v-if="role === 'customer'" class="grid gap-4 sm:grid-cols-2">
      <DateField v-model="form.birthDate" label="تاریخ تولد" past /><AppSelect
        v-model="form.gender"
        label="جنسیت"
        :options="[
          { value: '0', label: 'مرد' },
          { value: '1', label: 'زن' },
        ]"
      />
    </div>
    <AppField
      v-model="form.password"
      label="رمز عبور"
      type="password"
      autocomplete="new-password"
      hint="حداقل ۸ کاراکتر"
      required
    /><AppField
      v-model="form.confirm"
      label="تکرار رمز عبور"
      type="password"
      autocomplete="new-password"
      required
    /><FeedbackMessage :message="task.error.value" /><Button
      type="submit"
      class="h-12 w-full"
      :disabled="task.pending.value"
      >{{ task.pending.value ? 'در حال ثبت‌نام…' : 'ایجاد حساب کاربری' }}</Button
    >
    <p class="text-center text-sm text-muted-foreground">
      قبلاً ثبت‌نام کرده‌اید؟ <RouterLink to="/login" class="text-primary">ورود</RouterLink>
    </p>
    <p v-if="role === 'customer'" class="text-center text-xs">
      <RouterLink to="/signup/airline" class="text-primary">ثبت‌نام شرکت هواپیمایی</RouterLink>
    </p>
  </form>
</template>
