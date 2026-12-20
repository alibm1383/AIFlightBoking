زی <script setup lang="ts">
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import SectionCard from '@/components/shared/SectionCard.vue'
const accepted = defineModel<boolean>({ default: false })
</script>
<template>
  <SectionCard title="شرایط و مقررات کلی سفر"
    ><ul class="list-inside list-disc space-y-3 text-sm leading-8 text-muted-foreground">
      <li>مسئولیت کنترل مدارک سفر و ممنوعیت خروج از کشور بر عهدهٔ مسافر است.</li>
      <li>از همراه داشتن اشیای ممنوعه پرهیز فرمایید.</li>
      <li>پیش از پرواز، اطلاعات بلیط، تاریخ و ساعت حرکت را بررسی کنید.</li>
    </ul>
    <div class="mt-6 flex items-start gap-3 border-t pt-5">
      <Checkbox id="accept-terms" v-model="accepted" class="mt-1" /><Label
        for="accept-terms"
        class="cursor-pointer text-sm leading-7"
        >شرایط و مقررات سفر را مطالعه کرده‌ام و با آن موافقم.</Label
      >
    </div></SectionCard
  >
</template>
