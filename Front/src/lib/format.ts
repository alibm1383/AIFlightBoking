export const number = (value: number | string) =>
  new Intl.NumberFormat('fa-IR').format(Number(value) || 0)
export const money = (value: number) => `${number(value)} ریال`
export function date(value?: string, withTime = false) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '—'
  return new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(withTime ? ({ hour: '2-digit', minute: '2-digit' } as const) : {}),
  }).format(new Date(value))
}
export function time(value?: string) {
  if (!value || Number.isNaN(new Date(value).getTime())) return '--:--'
  return new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))
}
export function duration(departure: string, arrival: string) {
  const minutes = Math.round((new Date(arrival).getTime() - new Date(departure).getTime()) / 60000)
  if (!Number.isFinite(minutes) || minutes < 0) return '—'
  return `${number(Math.floor(minutes / 60))} ساعت و ${number(minutes % 60)} دقیقه`
}
export function englishDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}
export function localToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}
export function gender(value: number | '' | null) {
  return value === 0 ? 'مرد' : value === 1 ? 'زن' : '—'
}
