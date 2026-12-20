import { ref } from 'vue'
export function useTask() {
  const pending = ref(false)
  const error = ref('')
  const success = ref('')
  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (pending.value) return
    pending.value = true
    error.value = ''
    success.value = ''
    try {
      return await action()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'عملیات انجام نشد. دوباره تلاش کنید.'
    } finally {
      pending.value = false
    }
  }
  return { pending, error, success, run }
}
