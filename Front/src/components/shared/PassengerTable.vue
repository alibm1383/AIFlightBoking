<script setup lang="ts">
import type { Passenger } from '@/types/domain'
import { date, gender, number } from '@/lib/format'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
defineProps<{ passengers: Passenger[] }>()
</script>
<template>
  <Table
    ><TableHeader
      ><TableRow
        ><TableHead>ردیف</TableHead><TableHead>نام و نام خانوادگی</TableHead
        ><TableHead>کد ملی</TableHead><TableHead>تاریخ تولد</TableHead
        ><TableHead>جنسیت</TableHead></TableRow
      ></TableHeader
    ><TableBody
      ><TableRow v-for="(passenger, i) in passengers" :key="`${passenger.nationalCode}-${i}`"
        ><TableCell>{{ number(i + 1) }}</TableCell
        ><TableCell class="font-medium"
          >{{ passenger.firstName }} {{ passenger.lastName }}</TableCell
        ><TableCell dir="ltr" class="text-right">{{ passenger.nationalCode || '—' }}</TableCell
        ><TableCell>{{ date(passenger.birthDate) }}</TableCell
        ><TableCell>{{ gender(passenger.gender) }}</TableCell></TableRow
      ></TableBody
    ></Table
  >
</template>
