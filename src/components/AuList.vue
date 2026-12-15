<script setup lang="ts">
import { useColorValue } from './color'
import { computed, provide, ref, type CSSProperties } from 'vue'
import AuListChildren, { type ListNode } from './AuListChildren.vue'
import { AuListDepthKey, AuListKey, type ListDensity, type ListItem, type ListLines, type ListOpenStrategy, type ListSelectStrategy } from './list'
import { elevationShadow, getPropertyFromItem, roundedValue, useDimensions, type AuRounded, type DimensionProps } from './util'

/**
 * Lista de elementos: navegación, ajustes, resultados, bandejas. Se compone con
 * `AuListItem`, `AuListGroup` (plegable) y `AuListSubheader`, o se genera desde `items`.
 *
 * - `selectable` + `v-model:selected` para elegir elementos.
 * - `activatable` + `v-model:activated` para marcar el activo (navegación).
 * - `v-model:opened` con los grupos abiertos.
 * - Flechas ↑ ↓, Inicio y Fin mueven el foco entre elementos.
 */
export interface ListProps extends DimensionProps {
  /** Elementos a generar. Objetos con `title`, `value`, `children`… o textos sueltos. */
  items?: readonly (ListItem | string)[]
  /** Clave del título en cada elemento (ruta o función). */
  itemTitle?: string | ((item: any) => unknown)
  /** Clave del valor (ruta o función). */
  itemValue?: string | ((item: any) => unknown)
  /** Clave de los hijos (ruta o función). */
  itemChildren?: string | ((item: any) => unknown)
  /** Clave de las props extra (ruta o función); `true` usa el objeto entero como props. */
  itemProps?: string | boolean | ((item: any) => unknown)
  /** Clave del tipo (`divider`, `subheader`). */
  itemType?: string
  /** Alto de las filas. */
  density?: ListDensity
  /** Alto mínimo según líneas de texto: `one`, `two`, `three` o `false`. */
  lines?: ListLines
  /** Estilo de menú lateral: elementos redondeados con margen. */
  nav?: boolean
  /** Menos espacio horizontal entre icono y texto. */
  slim?: boolean
  /** Deshabilita todos los elementos. */
  disabled?: boolean
  /** Los elementos se pueden elegir (`v-model:selected`). */
  selectable?: boolean
  /** Los elementos se pueden activar (`v-model:activated`). */
  activatable?: boolean
  /** Cómo se eligen: `single-leaf` (uno, sólo hojas), `leaf`, `independent`, `single-independent`. */
  selectStrategy?: ListSelectStrategy
  /** Cómo se activan (mismas opciones que `selectStrategy`). Por defecto `single-independent`. */
  activeStrategy?: ListSelectStrategy
  /** Cómo se abren los grupos. */
  openStrategy?: ListOpenStrategy
  /** Siempre queda uno elegido / activo. */
  mandatory?: boolean
  /** Devuelve los objetos enteros en vez de sus `value` (con `items`). */
  returnObject?: boolean
  /** Color del elemento activo o elegido. */
  color?: string
  /** Color de fondo de la lista. */
  bgColor?: string
  border?: boolean
  rounded?: AuRounded
  elevation?: number | string
  /** Sangría de los grupos anidados (px). */
  indent?: number | string
  /** Etiqueta HTML del elemento raíz. */
  tag?: string
}
const props = withDefaults(defineProps<ListProps>(), {
  itemTitle: 'title',
  itemValue: 'value',
  itemChildren: 'children',
  itemProps: 'props',
  itemType: 'type',
  density: 'default',
  lines: 'one',
  selectStrategy: 'single-leaf',
  activeStrategy: 'single-independent',
  openStrategy: 'list',
  tag: 'div',
})

const selected = defineModel<unknown[]>('selected', { default: () => [] })
const activated = defineModel<unknown[]>('activated', { default: () => [] })
const opened = defineModel<unknown[]>('opened', { default: () => [] })

const emit = defineEmits<{
  /** Se pulsó un grupo para abrirlo o cerrarlo. */
  'click:open': [payload: { id: unknown; value: boolean; event?: Event }]
  /** Se pulsó un elemento elegible. */
  'click:select': [payload: { id: unknown; value: boolean; event?: Event }]
  /** Se pulsó un elemento activable. */
  'click:activate': [payload: { id: unknown; value: boolean; event?: Event }]
}>()

const has = (list: readonly unknown[], v: unknown) => list.some((x) => x === v)
const single = (s: ListSelectStrategy) => s.startsWith('single')
const leafOnly = (s: ListSelectStrategy) => s.endsWith('leaf')

function apply(list: unknown[], value: unknown, on: boolean, isLeaf: boolean, strategy: ListSelectStrategy): unknown[] | null {
  if (leafOnly(strategy) && !isLeaf) return null
  if (on) return single(strategy) ? [value] : has(list, value) ? list : [...list, value]
  if (props.mandatory && list.length <= 1) return null
  return list.filter((x) => x !== value)
}

provide(AuListKey, {
  density: computed(() => props.density),
  lines: computed(() => props.lines),
  nav: computed(() => props.nav),
  slim: computed(() => props.slim),
  disabled: computed(() => props.disabled),
  color: computed(() => props.color),
  selectable: computed(() => props.selectable),
  activatable: computed(() => props.activatable),
  isSelected: (v) => has(selected.value, v),
  isActivated: (v) => has(activated.value, v),
  isOpen: (v) => has(opened.value, v),
  select(value, on, isLeaf, event) {
    const next = apply(selected.value, value, on, isLeaf, props.selectStrategy)
    if (!next) return
    selected.value = next
    emit('click:select', { id: value, value: on, event })
  },
  activate(value, on, isLeaf, event) {
    const next = apply(activated.value, value, on, isLeaf, props.activeStrategy)
    if (!next) return
    activated.value = next
    emit('click:activate', { id: value, value: on, event })
  },
  open(value, on, event) {
    if (on) opened.value = props.openStrategy === 'single' ? [value] : has(opened.value, value) ? opened.value : [...opened.value, value]
    else opened.value = opened.value.filter((x) => x !== value)
    emit('click:open', { id: value, value: on, event })
  },
  onLeafClick() {
    if (props.openStrategy === 'list' && (props.selectable || props.activatable)) opened.value = []
  },
})
provide(AuListDepthKey, 0)

/* --- items → nodos --- */
type Node = ListNode
let seq = 0
function toNodes(items: readonly unknown[] | undefined): Node[] {
  return (items ?? []).map((raw) => {
    if (typeof raw !== 'object' || raw == null) return { key: seq++, type: 'item', title: String(raw), value: raw, raw, props: { title: String(raw), value: raw } }
    const title = String(getPropertyFromItem(raw, props.itemTitle, '') ?? '')
    const value = props.returnObject ? raw : getPropertyFromItem(raw, props.itemValue, title)
    const type = (getPropertyFromItem(raw, props.itemType, 'item') as Node['type']) ?? 'item'
    const extra = props.itemProps === true ? { ...(raw as object) } : props.itemProps === false ? {} : ((getPropertyFromItem(raw, props.itemProps, {}) as Record<string, unknown>) ?? {})
    const r = raw as ListItem
    const children = getPropertyFromItem(raw, props.itemChildren) as unknown[] | undefined
    return {
      key: seq++,
      type,
      title,
      value,
      raw,
      props: { title, subtitle: r.subtitle, value, prependIcon: r.prependIcon, appendIcon: r.appendIcon, disabled: r.disabled, to: r.to, href: r.href, ...extra },
      children: Array.isArray(children) && children.length ? toNodes(children) : undefined,
    }
  })
}
const nodes = computed(() => toNodes(props.items))

/* --- navegación con teclado --- */
const root = ref<HTMLElement>()
function onKeydown(e: KeyboardEvent) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) || !root.value) return
  const focusables = [...root.value.querySelectorAll<HTMLElement>('.au-list-item:not([aria-disabled="true"])')].filter(
    (el) => el.tabIndex >= 0 && el.offsetParent !== null,
  )
  if (!focusables.length) return
  e.preventDefault()
  const i = focusables.indexOf(document.activeElement as HTMLElement)
  const next =
    e.key === 'Home' ? 0
    : e.key === 'End' ? focusables.length - 1
    : e.key === 'ArrowDown' ? (i + 1) % focusables.length
    : (i - 1 + focusables.length) % focusables.length
  focusables[next]?.focus()
}

/** Mueve el foco al primer / último / siguiente / anterior elemento. */
function focus(location: 'first' | 'last' | 'next' | 'prev' = 'first') {
  const key = { first: 'Home', last: 'End', next: 'ArrowDown', prev: 'ArrowUp' }[location]
  onKeydown(new KeyboardEvent('keydown', { key }))
}
defineExpose({ focus })

const dims = useDimensions(props)
const style = computed<CSSProperties>(() => ({
  ...dims.value,
  background: toCss(props.bgColor),
  borderRadius: roundedValue(props.rounded),
  boxShadow: elevationShadow(props.elevation),
  '--_indent': props.indent != null ? `${Number(props.indent)}px` : undefined,
}))
const role = computed(() => (props.selectable ? 'listbox' : 'list'))

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <component
    :is="tag"
    ref="root"
    class="au-list"
    :class="[`au-list--${density}`, { 'au-list--nav': nav, 'au-list--border': border, 'au-list--slim': slim, 'au-list--disabled': disabled }]"
    :style="style"
    :role="role"
    :aria-multiselectable="selectable && !selectStrategy.startsWith('single') ? true : undefined"
    @keydown="onKeydown"
  >
    <AuListChildren :nodes="nodes">
      <template v-for="(_, name) in $slots" #[name]="p"><slot v-if="name !== 'default'" :name="name" v-bind="p ?? {}" /></template>
    </AuListChildren>
    <slot />
  </component>
</template>

<style>
.au-list { display: flex; flex-direction: column; min-width: 0; padding: 4px 0; outline: none; overflow: auto; color: var(--au-text); }
.au-list--border { border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.au-list--nav { padding: 6px; gap: 1px; }
.au-list__divider { margin: 4px 0; }
.au-list--disabled { pointer-events: none; color: var(--au-text-disabled); }
</style>
