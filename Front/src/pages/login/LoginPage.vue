<script setup lang="ts">
import AuthLayout from '@/layouts/AuthLayout.vue'
import LoginForm from './components/LoginForm.vue'
</script>
<template>
  <AuthLayout
    title="به ژئوتریپ خوش آمدید"
    description="برای مدیریت رزروها وارد حساب کاربری خود شوید."
    ><LoginForm
  /></AuthLayout>
</template>
