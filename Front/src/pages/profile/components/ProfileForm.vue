<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { accountApi } from '@/services/account'
import { useTask } from '@/composables/useTask'
import { validEmail } from '@/lib/validation'
import AppField from '@/components/shared/AppField.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import DateField from '@/components/shared/DateField.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
const auth = useAuthStore()
const task = useTask()
const form = reactive({ firstName: '', lastName: '', email: '', birthDate: '', gender: '' })
watch(
  () => auth.profile,
  () => {
    const d = auth.details
    Object.assign(form, {
      firstName: d.companyName || d.firstName || '',
      lastName: d.lastName || '',
      email: auth.profile?.email || '',
      birthDate: d.birthDate?.slice(0, 10) || '',
      gender: d.gender == null ? '' : String(d.gender),
    })
  },
  { immediate: true },
)
async function submit() {
  await task.run(async () => {
    if (!form.firstName.trim()) throw new Error('نام را وارد کنید.')
    if (form.email && !validEmail(form.email)) throw new Error('ایمیل معتبر وارد کنید.')
    const role =
      auth.role === 1 ? 'admin' : auth.role === 2 ? 'airline' : auth.role === 3 ? 'customer' : null
    if (!role) throw new Error('نقش حساب کاربری معتبر نیست.')
    const body =
      role === 'airline'
        ? { CompanyName: form.firstName.trim(), Email: form.email || null }
        : {
            FirstName: form.firstName.trim(),
            LastName: form.lastName.trim() || null,
            Email: form.email || null,
            BirthDate: form.birthDate || null,
            Gender: form.gender === '' ? null : Number(form.gender),
          }
    await accountApi.update(role, body)
    task.success.value = 'اطلاعات پروفایل با موفقیت به‌روز شد.'
    await auth.loadProfile(true)
  })
}
</script>
<template>
  <form class="space-y-5" @submit.prevent="submit">
    <div class="grid gap-5 sm:grid-cols-2">
      <AppField
        v-model="form.firstName"
        :label="auth.role === 2 ? 'نام شرکت' : 'نام'"
        required
      /><AppField v-if="auth.role !== 2" v-model="form.lastName" label="نام خانوادگی" /><AppField
        v-model="form.email"
        label="ایمیل"
        type="email"
        dir="ltr"
      /><AppField
        :model-value="auth.profile?.phoneNumber || ''"
        label="شماره موبایل"
        disabled
        dir="ltr"
        hint="شماره موبایل در API فعلی قابل تغییر نیست."
      /><template v-if="auth.role !== 2"
        ><DateField v-model="form.birthDate" label="تاریخ تولد" past /><AppSelect
          v-model="form.gender"
          label="جنسیت"
          :options="[
            { value: '0', label: 'مرد' },
            { value: '1', label: 'زن' },
          ]"
      /></template>
    </div>
    <FeedbackMessage :message="task.error.value" /><FeedbackMessage
      :message="task.success.value"
      variant="success"
    /><Button type="submit" :disabled="task.pending.value">{{
      task.pending.value ? 'در حال ذخیره…' : 'ذخیرهٔ تغییرات'
    }}</Button>
  </form>
</template>
