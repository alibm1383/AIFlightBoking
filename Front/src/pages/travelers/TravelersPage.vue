<script setup lang="ts">
import { ref } from 'vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import { Button } from '@/components/ui/button'
import TravelerDialog from './modals/TravelerDialog.vue'
const open = ref(false)
</script>
<template>
  <AccountLayout
    ><PageHeading title="لیست مسافران" description="اطلاعات همراهان سفر"
      ><Button @click="open = true">افزودن مسافر جدید</Button></PageHeading
    ><AsyncState
      empty
      empty-title="مسافر ذخیره‌شده‌ای در دسترس نیست"
      empty-description="این بخش در Theme نمونهٔ ظاهری است و سرویس ذخیره‌سازی ندارد. اطلاعات مسافران هر رزرو در زمان رزرو دریافت می‌شود." /><TravelerDialog
      v-model:open="open"
  /></AccountLayout>
</template>
