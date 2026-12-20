<script setup lang="ts">
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
import NotificationPreferences from './components/NotificationPreferences.vue'
</script>
<template>
  <AccountLayout
    ><PageHeading title="تنظیمات" description="تنظیمات اعلان و امنیت حساب مطابق رابط Theme" />
    <div class="space-y-6">
      <FeedbackMessage
        variant="info"
        message="در کد Theme برای ذخیرهٔ تنظیمات و فعال‌سازی تأیید دومرحله‌ای API وجود ندارد؛ این بخش پیش‌نمایش رابط است."
      /><NotificationPreferences /><SectionCard title="تنظیمات امنیتی"
        ><h2 class="text-sm font-semibold">تأیید دومرحله‌ای</h2>
        <p class="my-4 text-sm leading-7 text-muted-foreground">
          فعال‌سازی این قابلیت به پشتیبانی سرویس احراز هویت نیاز دارد.
        </p>
        <Button disabled variant="outline">ارسال کد؛ نیازمند API</Button></SectionCard
      ><Button disabled>ذخیرهٔ تنظیمات؛ نیازمند API</Button>
    </div></AccountLayout
  >
</template>
