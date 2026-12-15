import {
  computed,
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type CSSProperties,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

/**
 * Sistema de layout de la aplicación, como el de Vuetify (`v-app` / `v-layout`).
 *
 * `AuApp` o `AuLayout` crean el layout; `AuAppBar`, `AuNavDrawer` y `AuFooter app` se registran
 * en él por orden de aparición (o por `order`) y cada uno ocupa un borde. El primero en
 * registrarse se queda con el borde completo y los siguientes se colocan dentro del hueco
 * que queda; `AuMain` recibe como padding el espacio que ocupan todos.
 */

export type LayoutPosition = 'top' | 'bottom' | 'left' | 'right'

export interface LayoutItemOptions {
  /** Borde que ocupa. */
  position: MaybeRefOrGetter<LayoutPosition>
  /** Espacio que reserva en el layout (px). 0 si flota o está oculto. */
  size: MaybeRefOrGetter<number>
  /** Si es false no reserva espacio (sigue colocándose para poder animar la salida). */
  active?: MaybeRefOrGetter<boolean>
  /** Orden en el layout: menor se coloca antes. Por defecto, el de registro. */
  order?: MaybeRefOrGetter<number | string | undefined>
  /** Posición absoluta en vez de fija. */
  absolute?: MaybeRefOrGetter<boolean | undefined>
}

export interface LayoutItem {
  /** Estilos de posición del elemento (position, top/bottom/left/right, z-index). */
  styles: ComputedRef<CSSProperties>
  /** Espacio que ya ocupan los elementos colocados antes en cada borde. */
  offsets: ComputedRef<Record<LayoutPosition, number>>
}

export interface LayoutContext {
  /** true en el layout raíz (AuApp): los elementos usan `position: fixed`. */
  root: boolean
  register(options: LayoutItemOptions): LayoutItem
  /** Espacio total ocupado en cada borde: padding de AuMain. */
  padding: ComputedRef<Record<LayoutPosition, number>>
  /** true tras la primera colocación: a partir de ahí los cambios se animan. */
  ready: Ref<boolean>
}

export const AuLayoutKey: InjectionKey<LayoutContext> = Symbol.for('aura:layout')

interface Entry {
  id: number
  index: number
  position: LayoutPosition
  size: number
  active: boolean
  order: number
  absolute: boolean
}

const zero = (): Record<LayoutPosition, number> => ({ top: 0, bottom: 0, left: 0, right: 0 })
let uid = 0

/** Crea un layout y lo comparte con sus descendientes. Lo usan AuApp y AuLayout. */
export function createLayout(options: { root: boolean }): LayoutContext {
  const entries = reactive(new Map<number, Entry>())
  const ready = ref(false)
  let registered = 0

  /** Para cada elemento, lo que ya ocupan los anteriores; y el total. */
  const placement = computed(() => {
    const sorted = [...entries.values()].sort((a, b) => a.order - b.order || a.index - b.index)
    const acc = zero()
    const byId = new Map<number, { offsets: Record<LayoutPosition, number>; z: number }>()
    sorted.forEach((e, i) => {
      // Los primeros quedan por encima: así el borde que «manda» tapa a los que se meten dentro.
      byId.set(e.id, { offsets: { ...acc }, z: sorted.length - i })
      if (e.active) acc[e.position] += e.size
    })
    return { byId, total: acc }
  })

  function register(item: LayoutItemOptions): LayoutItem {
    const id = ++uid
    const index = registered++
    const entry = computed<Entry>(() => {
      const order = Number(toValue(item.order))
      return {
        id,
        index,
        position: toValue(item.position),
        size: Math.max(0, toValue(item.size) || 0),
        active: toValue(item.active) ?? true,
        order: Number.isFinite(order) ? order : 0,
        absolute: !!toValue(item.absolute),
      }
    })
    // Mantiene el mapa al día de forma síncrona: el layout se recalcula en el mismo tick.
    const stop = watch(entry, (value) => entries.set(id, value), { immediate: true, flush: 'sync' })
    if (getCurrentInstance()) {
      onBeforeUnmount(() => {
        stop()
        entries.delete(id)
      })
    }

    const offsets = computed(() => placement.value.byId.get(id)?.offsets ?? zero())
    const styles = computed<CSSProperties>(() => {
      const e = entry.value
      const p = placement.value.byId.get(id)
      const o = p?.offsets ?? zero()
      const s: CSSProperties = {
        position: e.absolute || !options.root ? 'absolute' : 'fixed',
        zIndex: `calc(var(--au-z-sticky) + ${p?.z ?? 0})`,
      }
      if (e.position === 'top' || e.position === 'bottom') {
        s[e.position] = `${o[e.position]}px`
        s.left = `${o.left}px`
        s.right = `${o.right}px`
      } else {
        s[e.position] = `${o[e.position]}px`
        s.top = `${o.top}px`
        s.bottom = `${o.bottom}px`
      }
      return s
    })
    return { styles, offsets }
  }

  const padding = computed(() => placement.value.total)

  const ctx: LayoutContext = { root: options.root, register, padding, ready }
  provide(AuLayoutKey, ctx)
  onMounted(() => requestAnimationFrame(() => (ready.value = true)))
  return ctx
}

/** El layout más cercano, si lo hay (fuera de AuApp/AuLayout devuelve `undefined`). */
export function useLayout(): LayoutContext | undefined {
  return inject(AuLayoutKey, undefined)
}

/** Registra el componente actual como elemento del layout más cercano, si existe. */
export function useLayoutItem(options: LayoutItemOptions): (LayoutItem & { layout: LayoutContext }) | undefined {
  const layout = useLayout()
  if (!layout) return undefined
  return { ...layout.register(options), layout }
}
