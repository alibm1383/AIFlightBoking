<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>
<template>
  <div class="page-container py-24 text-center">
    <p class="text-6xl font-bold text-primary">۴۰۴</p>
    <h1 class="mt-6 text-2xl font-bold">صفحهٔ مورد نظر پیدا نشد</h1>
    <p class="mb-7 mt-4 text-sm text-muted-foreground">
      آدرس را بررسی کنید یا به صفحهٔ اصلی برگردید.
    </p>
    <Button as-child><RouterLink to="/">صفحهٔ اصلی</RouterLink></Button>
  </div>
</template>
