<script setup lang="ts">
import { Plane } from '@lucide/vue'
import type { Flight } from '@/types/domain'
import { useCatalogStore } from '@/stores/catalog'
import { time, duration } from '@/lib/format'
defineProps<{ flight: Flight }>()
const catalog = useCatalogStore()
</script>
<template>
  <div class="flex min-w-0 items-center gap-3 sm:gap-6">
    <div class="min-w-0 flex-1">
      <p class="text-xl font-bold tabular-nums">{{ time(flight.departureTime) }}</p>
      <p class="mt-2 text-xs leading-6 text-muted-foreground">
        {{ catalog.airportName(flight.sourceId) }}
      </p>
    </div>
    <div class="w-20 shrink-0 text-center sm:w-32">
      <div class="relative border-t border-dashed border-primary/40">
        <Plane
          class="absolute left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rotate-180 bg-card text-primary"
        />
      </div>
      <p class="mt-4 text-[11px] leading-5 text-muted-foreground">
        {{ duration(flight.departureTime, flight.arrivalTime) }}
      </p>
    </div>
    <div class="min-w-0 flex-1 text-left">
      <p class="text-xl font-bold tabular-nums">{{ time(flight.arrivalTime) }}</p>
      <p class="mt-2 text-xs leading-6 text-muted-foreground">
        {{ catalog.airportName(flight.destinationId) }}
      </p>
    </div>
  </div>
</template>
