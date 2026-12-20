<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFlightDetail } from './useFlightDetail'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import BookingSteps from '@/components/flights/BookingSteps.vue'
import FlightCard from '@/components/flights/FlightCard.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import TravelTerms from './components/TravelTerms.vue'
const { flight, task, load } = useFlightDetail()
const auth = useAuthStore()
const router = useRouter()
const accepted = ref(false)
function next() {
  if (!flight.value || !accepted.value) return
  sessionStorage.setItem('acceptedBookingTerms', 'true')
  const path = `/booking/${flight.value.id}`
  void router.push(auth.isLoggedIn ? path : { path: '/login', query: { redirect: path } })
}
</script>
<template>
  <div class="page-container max-w-5xl py-10">
    <BookingSteps :current="1" /><PageHeading
      title="بررسی پرواز و شرایط سفر"
      description="پیش از ثبت اطلاعات مسافران، جزئیات پرواز را بررسی کنید."
    /><AsyncState :loading="task.pending.value" :error="task.error.value" @retry="load"
      ><div v-if="flight" class="space-y-6">
        <FlightCard :flight="flight" readonly /><TravelTerms v-model="accepted" />
        <div class="flex flex-wrap items-center justify-between gap-4">
          <Button variant="outline" as-child
            ><RouterLink to="/flights">بازگشت به پروازها</RouterLink></Button
          ><Button
            class="h-12 px-8"
            :disabled="!accepted || flight.availableSeats < 1"
            @click="next"
            >{{ auth.isLoggedIn ? 'مرحله بعد؛ اطلاعات مسافران' : 'ورود و ادامهٔ رزرو' }}</Button
          >
        </div>
        <p v-if="flight.availableSeats < 1" class="text-sm text-destructive">
          ظرفیت این پرواز تکمیل شده است.
        </p>
      </div></AsyncState
    >
  </div>
</template>
