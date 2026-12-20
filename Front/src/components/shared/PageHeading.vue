<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
<template>
  <div class="mb-7 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold leading-relaxed">{{ title }}</h1>
      <p v-if="description" class="mt-2 text-sm leading-7 text-muted-foreground">
        {{ description }}
      </p>
    </div>
    <slot />
  </div>
</template>
