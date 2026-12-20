<script setup lang="ts">
import { ref } from 'vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import { Button } from '@/components/ui/button'
import DeleteAccountDialog from './modals/DeleteAccountDialog.vue'
const open = ref(false)
</script>
<template>
  <AccountLayout
    ><PageHeading title="حذف پروفایل" /><SectionCard title="ذخیرهٔ اطلاعات پیش از حذف"
      ><p class="mb-6 text-sm leading-8 text-muted-foreground">
        پیش از هر تغییری، رسید رزروهای خود را از بخش رزروها دریافت کنید. حذف حساب در کد فعلی Theme
        به سرویس متصل نیست.
      </p>
      <div class="flex flex-wrap gap-3">
        <Button variant="destructive" @click="open = true">بررسی حذف حساب</Button
        ><Button variant="outline" as-child
          ><RouterLink to="/account/profile">منصرف شدم</RouterLink></Button
        >
      </div></SectionCard
    ><DeleteAccountDialog v-model:open="open"
  /></AccountLayout>
</template>
