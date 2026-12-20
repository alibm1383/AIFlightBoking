<script setup lang="ts">
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import FlightForm from './components/FlightForm.vue'
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="افزودن پرواز"
      description="مسیر، زمان حرکت و شمارهٔ پرواز شرکت خود را ثبت کنید." /><SectionCard
      title="مشخصات پرواز"
      ><FlightForm /></SectionCard
  ></AccountLayout>
</template>
