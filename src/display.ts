import { computed, shallowRef, type ComputedRef, type ShallowRef } from 'vue'

/** Puntos de corte (px), los mismos que Vuetify. */
export const breakpoints = { xs: 0, sm: 600, md: 960, lg: 1280, xl: 1920, xxl: 2560 } as const
export type Breakpoint = keyof typeof breakpoints

export interface DisplayInstance {
  width: ShallowRef<number>
  height: ShallowRef<number>
  /** Punto de corte actual. */
  name: ComputedRef<Breakpoint>
  /** true por debajo del punto de corte móvil indicado (por defecto `md`, 960px). */
  mobile: ComputedRef<boolean>
  smAndDown: ComputedRef<boolean>
  mdAndDown: ComputedRef<boolean>
  mdAndUp: ComputedRef<boolean>
  lgAndUp: ComputedRef<boolean>
}

const canUseDom = typeof window !== 'undefined'
const width = shallowRef(canUseDom ? innerWidth : 1280)
const height = shallowRef(canUseDom ? innerHeight : 800)
let listening = false
function listen() {
  if (listening || !canUseDom) return
  listening = true
  let frame = 0
  addEventListener('resize', () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      width.value = innerWidth
      height.value = innerHeight
    })
  }, { passive: true })
}

export function toPx(bp: Breakpoint | number): number {
  return typeof bp === 'number' ? bp : breakpoints[bp]
}

/**
 * Tamaño de pantalla reactivo, como `useDisplay()` de Vuetify.
 *
 * ```ts
 * const { mobile, name } = useDisplay()        // móvil por debajo de 960px
 * const { mobile } = useDisplay('lg')          // o por debajo de 1280px
 * ```
 */
export function useDisplay(mobileBreakpoint: Breakpoint | number = 'md'): DisplayInstance {
  listen()
  const name = computed<Breakpoint>(() => {
    const w = width.value
    return (Object.keys(breakpoints) as Breakpoint[]).reduce((acc, k) => (w >= breakpoints[k] ? k : acc), 'xs')
  })
  return {
    width,
    height,
    name,
    mobile: computed(() => width.value < toPx(mobileBreakpoint)),
    smAndDown: computed(() => width.value < breakpoints.md),
    mdAndDown: computed(() => width.value < breakpoints.lg),
    mdAndUp: computed(() => width.value >= breakpoints.md),
    lgAndUp: computed(() => width.value >= breakpoints.lg),
  }
}
