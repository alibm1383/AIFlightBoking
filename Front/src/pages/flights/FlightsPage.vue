<script setup lang="ts">
import { ref } from 'vue'
import type { Flight } from '@/types/domain'
import { useFlights } from './useFlights'
import FlightSearchForm from '@/components/flights/FlightSearchForm.vue'
import FlightCard from '@/components/flights/FlightCard.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import ResultsToolbar from './components/ResultsToolbar.vue'
import FlightDetailsDialog from './modals/FlightDetailsDialog.vue'
const { search, flights, order, searched, task, select, submit, auth } = useFlights()
const detail = ref<Flight | null>(null)
const open = ref(false)
function showDetails(flight: Flight) {
  detail.value = flight
  open.value = true
}
</script>
<template>
  <section class="bg-primary py-8">
    <div class="page-container">
      <h1 class="mb-5 text-xl font-bold text-white">پرواز مناسب سفرتان را پیدا کنید</h1>
      <FlightSearchForm v-model="search" :loading="task.pending.value" @search="submit" />
    </div>
  </section>
  <div class="page-container space-y-5 py-8">
    <PageHeading
      title="نتایج جست‌وجوی پرواز"
      description="قیمت و زمان پروازها را بررسی کنید و گزینهٔ مناسب را انتخاب کنید."
    /><ResultsToolbar v-model="order" :count="flights.length" /><AsyncState
      :loading="task.pending.value"
      :error="task.error.value"
      :empty="!flights.length"
      :empty-title="searched ? 'پروازی یافت نشد' : 'مسیر و تاریخ سفر را انتخاب کنید'"
      :empty-description="
        searched
          ? 'مسیر یا تاریخ جست‌وجو را تغییر دهید و دوباره تلاش کنید.'
          : 'پس از جست‌وجو، پروازهای موجود در این قسمت نمایش داده می‌شوند.'
      "
      @retry="submit(search)"
      ><div class="space-y-5">
        <FlightCard
          v-for="flight in flights"
          :key="flight.id"
          :flight="flight"
          :action-label="auth.role === 2 ? 'فهرست مسافران' : 'رزرو پرواز'"
          @select="select"
          @details="showDetails"
        /></div
    ></AsyncState>
  </div>
  <FlightDetailsDialog
    v-model:open="open"
    :flight="detail"
    :action-label="auth.role === 2 ? 'فهرست مسافران' : 'انتخاب و ادامه'"
    @select="select"
  />
</template>
