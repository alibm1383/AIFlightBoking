<script setup lang="ts">
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import CityForm from './components/CityForm.vue'
</script>
<template>
  <AccountLayout
    ><PageHeading title="افزودن شهر" description="نام و تصویر شهر جدید را ثبت کنید." /><SectionCard
      title="مشخصات شهر"
      ><CityForm /></SectionCard
  ></AccountLayout>
</template>
