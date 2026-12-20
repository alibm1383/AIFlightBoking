<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
defineProps<{ title: string; description?: string }>()
</script>
<template>
  <Card class="gap-0 overflow-hidden py-0 shadow-none"
    ><CardHeader class="border-b px-6 py-5"
      ><CardTitle class="text-base leading-7">{{ title }}</CardTitle
      ><CardDescription v-if="description" class="leading-6">{{
        description
      }}</CardDescription></CardHeader
    ><CardContent class="p-6"><slot /></CardContent
  ></Card>
</template>
