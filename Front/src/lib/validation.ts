import { englishDigits, localToday } from './format'
import type { Passenger, SearchParams } from '@/types/domain'
export const validPhone = (value: string) => /^09\d{9}$/.test(englishDigits(value))
export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
export function validateSearch(search: SearchParams) {
  if (!search.originAirportId || !search.destinationAirportId)
    return 'لطفاً فرودگاه مبدأ و مقصد را انتخاب کنید.'
  if (search.originAirportId === search.destinationAirportId)
    return 'فرودگاه مبدأ و مقصد نمی‌توانند یکسان باشند.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(search.flightDate)) return 'تاریخ پرواز را انتخاب کنید.'
  if (!Number.isInteger(search.passengers) || search.passengers < 1 || search.passengers > 5)
    return 'تعداد مسافران باید بین ۱ تا ۵ نفر باشد.'
  return ''
}
export function validNationalCode(input: string) {
  const code = englishDigits(input)
  if (!/^\d{10}$/.test(code) || /^(\d)\1{9}$/.test(code)) return false
  const remainder =
    [...code.slice(0, 9)].reduce((sum, digit, index) => sum + Number(digit) * (10 - index), 0) % 11
  return Number(code[9]) === (remainder < 2 ? remainder : 11 - remainder)
}
export function validatePassengers(passengers: Passenger[]) {
  const codes = new Set<string>()
  for (const [index, p] of passengers.entries()) {
    const label = `مسافر ${index + 1}`
    if (!p.firstName.trim() || !p.lastName.trim())
      return `نام و نام خانوادگی ${label} را وارد کنید.`
    if (!p.birthDate || p.birthDate > localToday()) return `تاریخ تولد ${label} معتبر نیست.`
    if (!validNationalCode(p.nationalCode)) return `کد ملی ${label} معتبر نیست.`
    const code = englishDigits(p.nationalCode)
    if (codes.has(code)) return `کد ملی ${label} تکراری است.`
    codes.add(code)
    if (p.gender !== 0 && p.gender !== 1) return `جنسیت ${label} را انتخاب کنید.`
  }
  return ''
}
