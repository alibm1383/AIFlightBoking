<script setup lang="ts">
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import AirportForm from './components/AirportForm.vue'
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="افزودن فرودگاه"
      description="فرودگاه را به شهر مربوط متصل کنید." /><SectionCard title="مشخصات فرودگاه"
      ><AirportForm /></SectionCard
  ></AccountLayout>
</template>
