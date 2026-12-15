<script setup lang="ts" generic="T">
import { computed, watch } from 'vue'
import type { SortItem } from './datatable'
import { getPropertyFromItem } from './util'

/**
 * Lógica de una tabla (búsqueda, orden, paginación, selección y expansión) sin imponer
 * marcado: el slot `default` recibe la página actual y las funciones para manejarla,
 * y tú la pintas como tarjetas, mosaicos o lo que quieras.
 */
export interface DataIteratorItem<I> {
  /** Elemento original. */
  raw: I
  /** Su valor único (`item-value`). */
  value: unknown
  /** Posición dentro de los resultados filtrados y ordenados. */
  index: number
}

const props = withDefaults(
  defineProps<{
    /** Elementos. */
    items: readonly T[]
    /** Valor único de cada elemento: ruta o función. Por defecto `'id'`. */
    itemValue?: string | ((item: T) => unknown)
    /** El `v-model` de selección guarda objetos en vez de valores. */
    returnObject?: boolean
    /** Texto de búsqueda. */
    search?: string
    /** Campos en los que busca (por defecto, todos los de primer nivel). */
    filterKeys?: string[]
    /** Filtro propio: `true` si el elemento casa con la búsqueda. */
    customFilter?: (value: unknown, query: string, item: T) => boolean
    /** Comparadores propios por clave. */
    customKeySort?: Record<string, (a: unknown, b: unknown) => number>
    /** Permite ordenar por varias claves a la vez. */
    multiSort?: boolean
    /** No permite quitar el orden. */
    mustSort?: boolean
    /** Muestra el slot `loader` en vez de los elementos. */
    loading?: boolean
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { itemValue: 'id', search: '', tag: 'div' },
)
/** Elementos elegidos (valores u objetos con `return-object`). */
const selected = defineModel<unknown[]>({ default: () => [] })
/** Valores de los elementos expandidos. */
const expanded = defineModel<unknown[]>('expanded', { default: () => [] })
/** Orden: `[{ key, order: 'asc' | 'desc' }]`. */
const sortBy = defineModel<SortItem[]>('sortBy', { default: () => [] })
/** Página actual (desde 1). */
const page = defineModel<number>('page', { default: 1 })
/** Elementos por página; `-1` = todos. */
const itemsPerPage = defineModel<number>('itemsPerPage', { default: 5 })
const emit = defineEmits<{
  /** Cambió la búsqueda, el orden o la paginación. */
  'update:options': [options: { page: number; itemsPerPage: number; sortBy: SortItem[]; search: string }]
}>()

const valueOf = (item: T) => getPropertyFromItem(item, props.itemValue, item)

const filtered = computed(() => {
  const q = props.search.trim().toLowerCase()
  if (!q) return props.items
  return props.items.filter((item) => {
    const keys = props.filterKeys ?? (item && typeof item === 'object' ? Object.keys(item) : [])
    const values = keys.length ? keys.map((k) => getPropertyFromItem(item, k)) : [item]
    return values.some((v) => (props.customFilter ? props.customFilter(v, q, item) : v != null && String(v).toLowerCase().includes(q)))
  })
})

const sorted = computed(() => {
  if (!sortBy.value.length) return filtered.value
  const list = [...filtered.value]
  list.sort((a, b) => {
    for (const { key, order } of sortBy.value) {
      const va = getPropertyFromItem(a, key)
      const vb = getPropertyFromItem(b, key)
      const cmp = props.customKeySort?.[key]?.(va, vb) ?? (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va ?? '').localeCompare(String(vb ?? ''), undefined, { numeric: true }))
      if (cmp) return order === 'desc' ? -cmp : cmp
    }
    return 0
  })
  return list
})

const pageCount = computed(() => (itemsPerPage.value < 0 ? 1 : Math.max(1, Math.ceil(sorted.value.length / itemsPerPage.value))))
watch(pageCount, (n) => page.value > n && (page.value = n))
watch(() => props.search, () => (page.value = 1))

const pageItems = computed<DataIteratorItem<T>[]>(() => {
  const start = itemsPerPage.value < 0 ? 0 : (page.value - 1) * itemsPerPage.value
  const end = itemsPerPage.value < 0 ? sorted.value.length : start + itemsPerPage.value
  return sorted.value.slice(start, end).map((raw, i) => ({ raw, value: valueOf(raw), index: start + i }))
})

watch([page, itemsPerPage, sortBy, () => props.search], () =>
  emit('update:options', { page: page.value, itemsPerPage: itemsPerPage.value, sortBy: sortBy.value, search: props.search }),
)

/* --- selección y expansión --- */
const key = (item: DataIteratorItem<T>) => (props.returnObject ? item.raw : item.value)
const isSelected = (items: DataIteratorItem<T> | DataIteratorItem<T>[]) =>
  ([] as DataIteratorItem<T>[]).concat(items).every((i) => selected.value.includes(key(i)))
function select(items: DataIteratorItem<T>[], value: boolean) {
  const keys = items.map(key)
  selected.value = value ? [...new Set([...selected.value, ...keys])] : selected.value.filter((k) => !keys.includes(k))
}
const toggleSelect = (item: DataIteratorItem<T>) => select([item], !isSelected(item))
const selectAll = (value: boolean) => select(sorted.value.map((raw, index) => ({ raw, value: valueOf(raw), index })), value)
const isExpanded = (item: DataIteratorItem<T>) => expanded.value.includes(item.value)
const toggleExpand = (item: DataIteratorItem<T>) =>
  (expanded.value = isExpanded(item) ? expanded.value.filter((v) => v !== item.value) : [...expanded.value, item.value])

function toggleSort(sortKey: string) {
  const current = sortBy.value.find((s) => s.key === sortKey)
  const rest = props.multiSort ? sortBy.value.filter((s) => s.key !== sortKey) : []
  if (!current) sortBy.value = [...rest, { key: sortKey, order: 'asc' }]
  else if (current.order === 'asc') sortBy.value = [...rest, { key: sortKey, order: 'desc' }]
  else sortBy.value = props.mustSort ? [...rest, { key: sortKey, order: 'asc' }] : rest
}

const slotProps = computed(() => ({
  items: pageItems.value,
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  pageCount: pageCount.value,
  itemsLength: sorted.value.length,
  sortBy: sortBy.value,
  prevPage: () => (page.value = Math.max(1, page.value - 1)),
  nextPage: () => (page.value = Math.min(pageCount.value, page.value + 1)),
  setPage: (p: number) => (page.value = Math.min(pageCount.value, Math.max(1, p))),
  setItemsPerPage: (n: number) => ((itemsPerPage.value = n), (page.value = 1)),
  toggleSort,
  isSelected,
  select,
  selectAll,
  toggleSelect,
  isExpanded,
  toggleExpand,
}))
</script>

<template>
  <component :is="tag" class="au-data-iterator" :aria-busy="loading || undefined">
    <slot name="header" v-bind="slotProps" />
    <slot v-if="loading" name="loader" v-bind="slotProps"><div class="au-data-iterator__state">Cargando…</div></slot>
    <slot v-else-if="!pageItems.length" name="no-data"><div class="au-data-iterator__state">Sin datos</div></slot>
    <slot v-else v-bind="slotProps" />
    <slot name="footer" v-bind="slotProps" />
  </component>
</template>

<style>
.au-data-iterator { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.au-data-iterator__state { padding: 24px; color: var(--au-text-secondary); text-align: center; }
</style>
