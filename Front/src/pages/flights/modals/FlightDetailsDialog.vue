<script setup lang="ts">
import type { Flight } from '@/types/domain'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import FlightCard from '@/components/flights/FlightCard.vue'
const open = defineModel<boolean>('open', { default: false })
defineProps<{ flight: Flight | null; actionLabel: string }>()
defineEmits<{ select: [flight: Flight] }>()
</script>
<template>
  <Dialog v-model:open="open"
    ><DialogContent class="max-h-[90dvh] overflow-y-auto sm:max-w-2xl" dir="rtl"
      ><DialogHeader class="text-right"
        ><DialogTitle>جزئیات پرواز {{ flight?.flightNumber }}</DialogTitle
        ><DialogDescription
          >اطلاعات پرواز انتخاب‌شده را بررسی کنید.</DialogDescription
        ></DialogHeader
      ><template v-if="flight"
        ><FlightCard :flight="flight" readonly />
        <p v-if="flight.description && flight.description !== 'string'" class="text-sm leading-8">
          {{ flight.description }}
        </p>
        <DialogFooter
          ><Button :disabled="flight.availableSeats < 1" @click="$emit('select', flight)">{{
            actionLabel
          }}</Button></DialogFooter
        ></template
      ></DialogContent
    ></Dialog
  >
</template>
