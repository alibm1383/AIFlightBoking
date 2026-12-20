<script setup lang="ts">
import { RouterView } from 'vue-router'
import { ConfigProvider } from 'reka-ui'
import AppHeader from '@/layouts/AppHeader.vue'
import AppFooter from '@/layouts/AppFooter.vue'
</script>
<template>
  <ConfigProvider dir="rtl" locale="fa-IR"
    ><div class="flex min-h-screen flex-col">
      <a href="#main-content" class="sr-only z-50 bg-white p-3 focus:not-sr-only focus:absolute"
        >رفتن به محتوای اصلی</a
      ><AppHeader />
      <main id="main-content" class="flex-1" tabindex="-1">
        <RouterView :key="$route.fullPath" />
      </main>
      <AppFooter /></div
  ></ConfigProvider>
</template>
