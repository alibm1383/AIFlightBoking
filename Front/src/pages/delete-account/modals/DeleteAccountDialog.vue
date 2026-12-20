<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
const open = defineModel<boolean>('open', { default: false })
</script>
<template>
  <Dialog v-model:open="open"
    ><DialogContent dir="rtl"
      ><DialogHeader class="text-right"
        ><DialogTitle>حذف پروفایل</DialogTitle
        ><DialogDescription
          >پیش از حذف حساب، از اطلاعات مورد نیاز خود نسخهٔ پشتیبان تهیه کنید.</DialogDescription
        ></DialogHeader
      ><FeedbackMessage
        variant="info"
        message="در Theme هیچ endpoint برای حذف حساب وجود ندارد. امکان حذف واقعی تا تعیین API غیرفعال است."
      /><DialogFooter
        ><Button variant="outline" @click="open = false">منصرف شدم</Button
        ><Button disabled variant="destructive">حذف حساب؛ نیازمند API</Button></DialogFooter
      ></DialogContent
    ></Dialog
  >
</template>
