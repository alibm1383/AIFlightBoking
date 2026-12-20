<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import RegistrationForm from '@/components/auth/RegistrationForm.vue'
</script>
<template>
  <AuthLayout
    title="ساخت حساب مسافر"
    description="برای رزرو و دسترسی به بلیط‌ها، اطلاعات خود را وارد کنید."
    ><RegistrationForm role="customer"
  /></AuthLayout>
</template>
