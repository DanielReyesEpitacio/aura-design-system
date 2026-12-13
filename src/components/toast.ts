import { reactive } from 'vue'

export type ToastType = 'neutral' | 'info' | 'success' | 'warning' | 'error'

export interface Toast {
  id: number
  title: string
  description?: string
  /** Icono y color, como `type` en AuBanner. */
  type: ToastType
  /** ms; 0 = no se cierra sola */
  duration: number
  action?: { label: string; onClick: () => void }
}

const state = reactive<{ items: Toast[] }>({ items: [] })
let seq = 0

function dismiss(id: number) {
  const i = state.items.findIndex((t) => t.id === id)
  if (i >= 0) state.items.splice(i, 1)
}

function push(input: Omit<Toast, 'id' | 'type' | 'duration'> & Partial<Pick<Toast, 'type' | 'duration'>>) {
  const toast: Toast = { type: 'neutral', duration: 5000, ...input, id: ++seq }
  state.items.push(toast)
  if (state.items.length > 4) state.items.shift()
  if (toast.duration > 0) setTimeout(() => dismiss(toast.id), toast.duration)
  return toast.id
}

/**
 * Notificaciones efímeras. Monta <AuToaster /> una vez en la raíz de la app.
 * const toast = useToast(); toast.success('Guardado')
 */
export function useToast() {
  return {
    items: state.items,
    push,
    dismiss,
    info: (title: string, description?: string) => push({ title, description, type: 'info' }),
    success: (title: string, description?: string) => push({ title, description, type: 'success' }),
    warning: (title: string, description?: string) => push({ title, description, type: 'warning' }),
    error: (title: string, description?: string) => push({ title, description, type: 'error', duration: 8000 }),
  }
}
