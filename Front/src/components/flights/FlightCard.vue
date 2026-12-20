<script setup lang="ts">
import type { Flight } from '@/types/domain'
import { useCatalogStore } from '@/stores/catalog'
import { date, money, number } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import FlightRoute from './FlightRoute.vue'
defineProps<{ flight: Flight; actionLabel?: string; readonly?: boolean }>()
defineEmits<{ select: [flight: Flight]; details: [flight: Flight] }>()
const catalog = useCatalogStore()
</script>
<template>
  <article class="overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md">
    <div class="flex flex-wrap gap-6 p-5 sm:p-6 lg:flex-nowrap lg:items-center">
      <div class="flex min-w-0 flex-1 flex-col gap-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <img src="/assets/img/air-1.png" alt="" class="size-10 object-contain" />
            <div>
              <h2 class="text-sm font-semibold">{{ catalog.airlineName(flight.airlineId) }}</h2>
              <p class="mt-1 text-xs text-muted-foreground">
                شماره پرواز {{ flight.flightNumber }}
              </p>
            </div>
          </div>
          <Badge variant="secondary" class="font-normal">{{ date(flight.departureTime) }}</Badge>
        </div>
        <FlightRoute :flight="flight" />
      </div>
      <div
        class="flex w-full items-center justify-between gap-4 border-t pt-5 lg:w-44 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-r lg:border-dashed lg:pt-0 lg:pr-5"
      >
        <div>
          <p class="text-lg font-bold text-primary">{{ money(flight.price) }}</p>
          <p
            class="mt-2 text-xs"
            :class="flight.availableSeats < 5 ? 'text-destructive' : 'text-muted-foreground'"
          >
            {{ number(flight.availableSeats) }} صندلی باقی‌مانده
          </p>
        </div>
        <Button
          v-if="!readonly"
          :disabled="flight.availableSeats < 1"
          @click="$emit('select', flight)"
          >{{ actionLabel || 'رزرو پرواز' }}</Button
        >
      </div>
    </div>
    <div v-if="!readonly" class="flex items-center justify-between border-t bg-muted/30 px-5 py-2">
      <span class="text-xs text-muted-foreground">پرواز یک‌طرفه</span
      ><Button variant="ghost" size="sm" class="text-primary" @click="$emit('details', flight)"
        >جزئیات پرواز</Button
      >
    </div>
  </article>
</template>
