<script setup lang="ts">
import { ref } from 'vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import { Button } from '@/components/ui/button'
import ProfileForm from './components/ProfileForm.vue'
import AvatarUpload from './components/AvatarUpload.vue'
import ChangePasswordDialog from './modals/ChangePasswordDialog.vue'
const passwordOpen = ref(false)
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="پروفایل من"
      description="اطلاعات شخصی و امنیت حساب کاربری خود را مدیریت کنید." />
    <div class="space-y-6">
      <SectionCard title="تصویر پروفایل"><AvatarUpload /></SectionCard
      ><SectionCard title="اطلاعات شخصی"><ProfileForm /></SectionCard
      ><SectionCard title="امنیت حساب"
        ><div class="flex flex-wrap items-center justify-between gap-4">
          <p class="text-sm text-muted-foreground">رمز عبور خود را به‌صورت دوره‌ای تغییر دهید.</p>
          <Button variant="outline" @click="passwordOpen = true">تغییر رمز عبور</Button>
        </div></SectionCard
      >
    </div>
    <ChangePasswordDialog v-model:open="passwordOpen"
  /></AccountLayout>
</template>
