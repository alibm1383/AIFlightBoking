<script setup lang="ts">
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { number } from '@/lib/format'
const model = defineModel<string>({ default: 'default' })
defineProps<{ count: number }>()
</script>
<template>
  <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
    <p class="text-sm">
      نمایش <strong class="text-primary">{{ number(count) }}</strong> پرواز
    </p>
    <Tabs v-model="model" dir="rtl"
      ><TabsList class="h-auto flex-wrap"
        ><TabsTrigger value="default">پیش‌فرض</TabsTrigger
        ><TabsTrigger value="high">بیشترین قیمت</TabsTrigger
        ><TabsTrigger value="low">کمترین قیمت</TabsTrigger></TabsList
      ></Tabs
    >
  </div>
</template>
