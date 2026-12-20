<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useBookings } from '@/composables/useBookings'
import { useTask } from '@/composables/useTask'
import { useBookingStore } from '@/stores/booking'
import { travelApi } from '@/services/travel'
import type { Booking } from '@/types/domain'
import AccountLayout from '@/layouts/AccountLayout.vue'
import PageHeading from '@/components/shared/PageHeading.vue'
import AsyncState from '@/components/shared/AsyncState.vue'
import FeedbackMessage from '@/components/shared/FeedbackMessage.vue'
import { Button } from '@/components/ui/button'
import BookingCard from './components/BookingCard.vue'
const { bookings, task, load, city } = useBookings()
const ticketTask = useTask()
const store = useBookingStore()
const router = useRouter()
async function ticket(booking: Booking) {
  await ticketTask.run(async () => {
    const passengers = await travelApi.bookingPassengers(booking.id)
    if (!passengers.length) throw new Error('اطلاعات مسافران این رزرو در دسترس نیست.')
    store.complete({
      bookingId: booking.id,
      flightId: booking.flightId,
      flightNumber: booking.flightNumber || booking.flight?.flightNumber || booking.pnrCode || '—',
      passengers,
      passengerCount: passengers.length,
      ticketPrice: booking.totalAmount / passengers.length,
      totalAmount: booking.totalAmount,
      completedAt: booking.bookingDate || '',
    })
    await router.push('/booking/success')
  })
}
</script>
<template>
  <AccountLayout
    ><PageHeading
      title="رزروهای من"
      description="رزروهای ثبت‌شده و بلیط‌های سفر خود را اینجا ببینید."
      ><Button as-child><RouterLink to="/flights">رزرو پرواز جدید</RouterLink></Button></PageHeading
    ><FeedbackMessage :message="ticketTask.error.value" class="mb-5" /><AsyncState
      :loading="task.pending.value"
      :error="task.error.value"
      :empty="!bookings.length"
      empty-title="هنوز رزروی ثبت نکرده‌اید"
      @retry="load"
      ><div class="space-y-5">
        <BookingCard
          v-for="booking in bookings"
          :key="booking.id"
          :booking="booking"
          :source="city(booking, 'source')"
          :destination="city(booking, 'destination')"
          :loading="ticketTask.pending.value"
          @ticket="ticket"
        /></div></AsyncState
  ></AccountLayout>
</template>
