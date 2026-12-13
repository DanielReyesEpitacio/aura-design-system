import { computed, ref, shallowRef, watchEffect, type ComputedRef, type Ref } from 'vue'

export type MotionPreference = 'system' | 'full' | 'reduced'

export interface MotionInstance {
  /** `'system'` respeta prefers-reduced-motion; `'full'` y `'reduced'` lo fuerzan. */
  preference: Ref<MotionPreference>
  /** true si ahora mismo las animaciones están reducidas. */
  reduced: ComputedRef<boolean>
}

let instance: MotionInstance | undefined

export function createMotion(initial: MotionPreference = 'system'): MotionInstance {
  const canUseDom = typeof window !== 'undefined'
  const preference = ref<MotionPreference>(initial)
  const media = canUseDom ? matchMedia('(prefers-reduced-motion: reduce)') : undefined
  const systemReduced = shallowRef(media?.matches ?? false)
  media?.addEventListener('change', (e) => (systemReduced.value = e.matches))
  const reduced = computed(() => preference.value === 'reduced' || (preference.value === 'system' && systemReduced.value))

  if (canUseDom) {
    watchEffect(() => {
      const root = document.documentElement
      if (preference.value === 'system') root.removeAttribute('data-au-motion')
      else root.setAttribute('data-au-motion', preference.value)
    })
  }
  instance = { preference, reduced }
  return instance
}

/** Preferencia de movimiento de la app (creada por `createAura({ motion })`). */
export function useMotion(): MotionInstance {
  return instance ?? createMotion()
}
