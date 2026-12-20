<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import RegistrationForm from '@/components/auth/RegistrationForm.vue'
</script>
<template>
  <AuthLayout
    title="ثبت‌نام شرکت هواپیمایی"
    description="اطلاعات شرکت را برای ایجاد حساب هواپیمایی وارد کنید."
    ><RegistrationForm role="airline"
  /></AuthLayout>
</template>
