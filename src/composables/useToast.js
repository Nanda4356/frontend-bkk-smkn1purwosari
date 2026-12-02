import { reactive } from 'vue'

const toasts = reactive([])
let seq = 0

export function useToast() {
  function remove(id) {
    const i = toasts.findIndex(t => t.id === id)
    if (i > -1) toasts.splice(i, 1)
  }

  function show({ type = 'success', title, message = '', duration = 3500 }) {
    const id = ++seq
    toasts.push({ id, type, title, message, duration })
    setTimeout(() => remove(id), duration)
  }

  return {
    toasts,
    remove,
    show,
    success: (title, message) => show({ type: 'success', title, message }),
    error: (title, message) => show({ type: 'error', title, message, duration: 5000 })
  }
}