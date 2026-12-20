<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Flight, PassengerRecord } from '@/types/domain'
import { travelApi } from '@/services/travel'
import { useTask } from '@/composables/useTask'
import { useCatalogStore } from '@/stores/catalog'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import SectionCard from '@/components/shared/SectionCard.vue'
import PassengerTable from '@/components/shared/PassengerTable.vue'
import FlightCard from '@/components/flights/FlightCard.vue'
const route = useRoute()
const task = useTask()
const flight = ref<Flight | null>(null)
const passengers = ref<PassengerRecord[]>([])
const catalog = useCatalogStore()
async function load() {
  await task.run(async () => {
    const id = Number(route.params.id)
    if (!Number.isInteger(id) || id <= 0) throw new Error('شناسهٔ پرواز معتبر نیست.')
    const results = await Promise.allSettled([
      travelApi.flight(id),
      travelApi.flightPassengers(id),
      catalog.loadAirports(),
    ])
    if (results[0].status === 'rejected') throw results[0].reason
    if (results[1].status === 'rejected') throw results[1].reason
    flight.value = results[0].value
    passengers.value = results[1].value
  })
}
onMounted(load)
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="فهرست مسافران پرواز"
      description="اطلاعات مسافران پرواز انتخاب‌شدهٔ شرکت هواپیمایی" /><AsyncState
      :loading="task.pending.value"
      :error="task.error.value"
      @retry="load"
      ><div class="space-y-6">
        <FlightCard v-if="flight" :flight="flight" readonly /><SectionCard title="مشخصات مسافران"
          ><AsyncState
            :empty="!passengers.length"
            empty-title="هنوز مسافری برای این پرواز ثبت نشده است"
            ><PassengerTable :passengers="passengers" /></AsyncState
        ></SectionCard></div></AsyncState
  ></AccountLayout>
</template>
