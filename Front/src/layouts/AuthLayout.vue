<script setup lang="ts">
defineProps<{ title: string; description: string }>()
</script>
<template>
  <div class="page-container py-10 lg:py-16">
    <div class="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border bg-card lg:grid-cols-2">
      <div class="p-6 sm:p-10">
        <h1 class="text-2xl font-bold">{{ title }}</h1>
        <p class="mb-8 mt-3 text-sm leading-7 text-muted-foreground">{{ description }}</p>
        <slot />
      </div>
      <div class="relative hidden items-center justify-center bg-secondary p-12 lg:flex">
        <div>
          <img src="/assets/img/login.svg" alt="" class="mx-auto mb-8 h-64 w-full object-contain" />
          <h2 class="text-center text-xl font-bold text-primary">همراه شما تا مقصد</h2>
          <p class="mt-4 text-center text-sm leading-8 text-muted-foreground">
            پروازتان را پیدا کنید و رزروهای خود را همیشه در دسترس داشته باشید.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
