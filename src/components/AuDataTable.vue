<script setup lang="ts" generic="T extends Record<string, any>">
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, watch, type ComponentPublicInstance, type VNode } from 'vue'
import { useLocale } from './locale'
import AuTable from './AuTable.vue'
import AuIcon from './AuIcon.vue'
import AuCheckbox from './AuCheckbox.vue'
import {
  cssSize, dataTableDefaults, defaultCompare, getPath,
  type DataTableHeader, type DataTableOptions, type DataTableProps, type SortItem,
} from './datatable'

/**
 * Tabla de datos: ordena, busca, selecciona, expande, agrupa y pagina
 * en el navegador. Para paginar en el backend usa AuDataTableServer (misma API + `items-length`).
 *
 * Slots: `top`, `bottom`, `headers`, `header.<key>`, `item`, `item.<key>`,
 * `item.data-table-select`, `item.data-table-expand`, `expanded-row`, `group-header`,
 * `body.prepend`, `body.append`, `no-data`, `loading`, `footer.prepend`, `tfoot`.
 */
const props = withDefaults(defineProps<DataTableProps<T>>(), dataTableDefaults)

const emit = defineEmits<{
  'update:modelValue': [value: unknown[]]
  'update:sortBy': [value: SortItem[]]
  'update:page': [value: number]
  'update:itemsPerPage': [value: number]
  'update:expanded': [value: unknown[]]
  'update:groupBy': [value: SortItem[]]
  'update:options': [value: DataTableOptions]
  'click:row': [event: MouseEvent, data: { item: T; index: number }]
}>()

/* ---------- Estado con v-model opcional (controlado o interno) ---------- */
function proxy<K extends 'modelValue' | 'sortBy' | 'page' | 'itemsPerPage' | 'expanded' | 'groupBy'>(key: K, fallback: NonNullable<DataTableProps<T>[K]>) {
  const internal = ref(props[key] ?? fallback) as { value: NonNullable<DataTableProps<T>[K]> }
  watch(() => props[key], (v) => v !== undefined && (internal.value = v as never))
  return computed<NonNullable<DataTableProps<T>[K]>>({
    get: () => (props[key] ?? internal.value) as NonNullable<DataTableProps<T>[K]>,
    set: (v) => {
      internal.value = v
      ;(emit as (e: string, v: unknown) => void)(`update:${key}`, v)
    },
  })
}
const selected = proxy('modelValue', [])
const sortBy = proxy('sortBy', [])
const page = proxy('page', 1)
const itemsPerPage = proxy('itemsPerPage', 10)
const expanded = proxy('expanded', [])
const groupBy = proxy('groupBy', [])

const server = computed(() => props.itemsLength !== undefined)
const { t, n } = useLocale()

/* ---------- Columnas ---------- */
type Column = DataTableHeader<T> & { internal?: 'select' | 'expand' }
const columns = computed<Column[]>(() => {
  const cols: Column[] = []
  if (props.showSelect) cols.push({ key: 'data-table-select', title: '', internal: 'select', width: 36, sortable: false })
  const grouped = new Set(groupBy.value.map((g) => g.key))
  cols.push(...props.headers.filter((h) => !grouped.has(h.key)))
  if (props.showExpand) cols.push({ key: 'data-table-expand', title: '', internal: 'expand', width: 36, sortable: false })
  return cols
})

function valueOf(item: T, h: DataTableHeader<T>): unknown {
  if (typeof h.value === 'function') return h.value(item)
  return getPath(item, h.value ?? h.key)
}
function display(item: T, h: DataTableHeader<T>) {
  const v = valueOf(item, h)
  return h.format ? h.format(v, item) : v
}
function keyOf(item: T): unknown {
  return typeof props.itemValue === 'function' ? props.itemValue(item) : getPath(item, props.itemValue)
}

/* ---------- Búsqueda, orden y paginación (en cliente) ---------- */
const filtered = computed(() => {
  const q = props.search?.trim().toLowerCase()
  if (server.value || !q) return props.items
  const keys = props.filterKeys ?? props.headers.filter((h) => h.filterable !== false).map((h) => h.key)
  return props.items.filter((item) =>
    keys.some((k) => {
      const h = props.headers.find((x) => x.key === k)
      const v = h ? valueOf(item, h) : getPath(item, k)
      return props.customFilter ? props.customFilter(v, q, item) : v != null && String(v).toLowerCase().includes(q)
    }),
  )
})

const sorted = computed(() => {
  const order = [...groupBy.value, ...sortBy.value]
  if (server.value || !order.length) return filtered.value
  return [...filtered.value].sort((a, b) => {
    for (const s of order) {
      const h = props.headers.find((x) => x.key === s.key)
      const x = h ? valueOf(a, h) : getPath(a, s.key)
      const y = h ? valueOf(b, h) : getPath(b, s.key)
      const r = (h?.sort ?? defaultCompare)(x, y)
      if (r) return s.order === 'desc' ? -r : r
    }
    return 0
  })
})

const total = computed(() => (server.value ? props.itemsLength! : filtered.value.length))
const perPage = computed(() => (itemsPerPage.value === -1 || props.virtual ? Math.max(total.value, 1) : itemsPerPage.value))
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)))
const start = computed(() => (total.value ? (page.value - 1) * perPage.value : 0))
const end = computed(() => Math.min(start.value + perPage.value, total.value))
const pageItems = computed(() => (server.value ? props.items : sorted.value.slice(start.value, end.value)))

function setPage(p: number) {
  page.value = Math.min(Math.max(1, p), pageCount.value)
}
function setItemsPerPage(n: number) {
  itemsPerPage.value = n
}
/* Al cambiar búsqueda, orden o tamaño de página se vuelve a la primera. */
watch(
  () => [props.search, JSON.stringify(sortBy.value), JSON.stringify(groupBy.value), itemsPerPage.value],
  () => page.value !== 1 && (page.value = 1),
)
watch(pageCount, (n) => page.value > n && !server.value && (page.value = n))

/* AuDataTableServer: avisa de lo que hay que pedir. */
const options = computed<DataTableOptions>(() => ({
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  sortBy: sortBy.value,
  groupBy: groupBy.value,
  search: props.search,
}))
watch(options, (o) => emit('update:options', o), { deep: true, immediate: true })

/* ---------- Orden por columna ---------- */
function sortIndex(key: string) {
  return sortBy.value.findIndex((s) => s.key === key)
}
function isSorted(key: string) {
  return sortIndex(key) >= 0
}
function sortOrder(key: string) {
  return sortBy.value[sortIndex(key)]?.order
}
function toggleSort(col: DataTableHeader<T>) {
  if (col.sortable === false) return
  const i = sortIndex(col.key)
  const current = sortBy.value[i]
  let next: SortItem | undefined
  if (!current) next = { key: col.key, order: 'asc' }
  else if (current.order === 'asc') next = { key: col.key, order: 'desc' }
  else next = props.mustSort ? { key: col.key, order: 'asc' } : undefined
  if (props.multiSort) {
    const list = sortBy.value.filter((s) => s.key !== col.key)
    sortBy.value = next ? (i >= 0 ? sortBy.value.map((s) => (s.key === col.key ? next! : s)) : [...list, next]) : list
  } else {
    sortBy.value = next ? [next] : []
  }
}
function sortIcon(key: string) {
  const o = sortOrder(key)
  return o === 'asc' ? 'arrow-up' : o === 'desc' ? 'arrow-down' : 'sort'
}

/* ---------- Selección ---------- */
const selectedKeys = computed(() => new Set(props.returnObject ? selected.value.map((i) => keyOf(i as T)) : selected.value))
function isSelected(item: T) {
  return selectedKeys.value.has(keyOf(item))
}
function select(items: T[], value: boolean) {
  const keys = new Set(items.map(keyOf))
  const rest = selected.value.filter((s) => !keys.has(props.returnObject ? keyOf(s as T) : s))
  const add = value ? items.map((i) => (props.returnObject ? i : keyOf(i))) : []
  selected.value = props.selectStrategy === 'single' ? add.slice(0, 1) : [...rest, ...add]
}
function toggleSelect(item: T) {
  if (props.selectStrategy === 'single') return (selected.value = isSelected(item) ? [] : [props.returnObject ? item : keyOf(item)])
  select([item], !isSelected(item))
}
const selectable = computed(() => (props.selectStrategy === 'all' ? filtered.value : pageItems.value))
const allSelected = computed(() => selectable.value.length > 0 && selectable.value.every(isSelected))
const someSelected = computed(() => !allSelected.value && selectable.value.some(isSelected))
function selectAll(value: boolean) {
  select(selectable.value, value)
}

/* ---------- Expansión ---------- */
function isExpanded(item: T) {
  return expanded.value.includes(keyOf(item))
}
function toggleExpand(item: T) {
  const k = keyOf(item)
  expanded.value = isExpanded(item) ? expanded.value.filter((x) => x !== k) : [...expanded.value, k]
}

/* ---------- Agrupación (un nivel) ---------- */
const closedGroups = ref(new Set<unknown>())
type Row = { type: 'item'; item: T; index: number } | { type: 'group'; key: string; value: unknown; items: T[]; id: string }
const rows = computed<Row[]>(() => {
  const g = groupBy.value[0]
  if (!g) return pageItems.value.map((item, index) => ({ type: 'item', item, index }))
  const out: Row[] = []
  let current: Extract<Row, { type: 'group' }> | undefined
  pageItems.value.forEach((item, index) => {
    const h = props.headers.find((x) => x.key === g.key)
    const v = h ? valueOf(item, h) : getPath(item, g.key)
    if (!current || current.value !== v) {
      current = { type: 'group', key: g.key, value: v, items: [], id: `${g.key}:${String(v)}` }
      out.push(current)
    }
    current.items.push(item)
    if (!closedGroups.value.has(current.id)) out.push({ type: 'item', item, index })
  })
  return out
})
function toggleGroup(id: string) {
  const s = new Set(closedGroups.value)
  s.has(id) ? s.delete(id) : s.add(id)
  closedGroups.value = s
}

/* ---------- Filas ---------- */
function onRowClick(e: MouseEvent, item: T, index: number) {
  if (props.expandOnClick) toggleExpand(item)
  emit('click:row', e, { item, index })
}
function slotProps(item: T, index: number) {
  return {
    item, index, columns: columns.value,
    isSelected: isSelected(item), toggleSelect: () => toggleSelect(item),
    isExpanded: isExpanded(item), toggleExpand: () => toggleExpand(item),
    props: { onClick: (e: MouseEvent) => onRowClick(e, item, index) },
  }
}
const colspan = computed(() => columns.value.length)

/* ---------- Virtualización (AuDataTableVirtual) ---------- */
const tableRef = ref<ComponentPublicInstance | null>(null)
const scrollTop = ref(0)
const viewport = ref(0)
/** Altos medidos por fila (clave de fila → px). */
const measured = shallowRef(new Map<string, number>())
const estimate = computed(() => props.itemHeight ?? ({ compact: 26, comfortable: 40, default: 32 } as const)[props.density ?? 'default'])
function rowKey(row: Row) {
  return row.type === 'group' ? `g:${row.id}` : `i:${String(keyOf(row.item))}`
}
/** offsets[i] = distancia desde arriba hasta la fila i; el último es el alto total. */
const offsets = computed(() => {
  const out = new Array<number>(rows.value.length + 1)
  out[0] = 0
  const m = measured.value
  rows.value.forEach((row, i) => (out[i + 1] = out[i]! + (m.get(rowKey(row)) ?? estimate.value)))
  return out
})
function indexAt(y: number) {
  const o = offsets.value
  let lo = 0
  let hi = o.length - 2
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (o[mid]! <= y) lo = mid
    else hi = mid - 1
  }
  return Math.max(0, lo)
}
const range = computed(() => {
  if (!props.virtual) return { start: 0, end: rows.value.length }
  const extra = props.overscan ?? 5
  const start = Math.max(0, indexAt(scrollTop.value) - extra)
  const end = Math.min(rows.value.length, indexAt(scrollTop.value + (viewport.value || 400)) + 1 + extra)
  return { start, end }
})
const renderRows = computed(() => (props.virtual ? rows.value.slice(range.value.start, range.value.end) : rows.value))
const padTop = computed(() => (props.virtual ? offsets.value[range.value.start] ?? 0 : 0))
const padBottom = computed(() => (props.virtual ? Math.max(0, offsets.value[rows.value.length]! - (offsets.value[range.value.end] ?? 0)) : 0))

let scroller: HTMLElement | null = null
let resizeObserver: ResizeObserver | undefined
function onScroll() {
  if (scroller) scrollTop.value = scroller.scrollTop
}
function measure() {
  if (!props.virtual) return
  const root = tableRef.value?.$el as HTMLElement | undefined
  if (!root) return
  const sums = new Map<string, number>()
  root.querySelectorAll<HTMLElement>('tbody > tr[data-vkey]').forEach((tr) => {
    const k = tr.dataset.vkey!
    sums.set(k, (sums.get(k) ?? 0) + tr.getBoundingClientRect().height)
  })
  let changed = false
  const next = new Map(measured.value)
  sums.forEach((h, k) => {
    if (Math.abs((next.get(k) ?? -1) - h) > 0.5) {
      next.set(k, h)
      changed = true
    }
  })
  if (changed) measured.value = next
}
onMounted(() => {
  if (!props.virtual) return
  scroller = (tableRef.value?.$el as HTMLElement | undefined)?.querySelector('.au-table__scroll') ?? null
  if (!scroller) return
  scroller.addEventListener('scroll', onScroll, { passive: true })
  viewport.value = scroller.clientHeight
  resizeObserver = new ResizeObserver(() => (viewport.value = scroller?.clientHeight ?? 0))
  resizeObserver.observe(scroller)
  nextTick(measure)
})
onUpdated(() => nextTick(measure))
onBeforeUnmount(() => {
  scroller?.removeEventListener('scroll', onScroll)
  resizeObserver?.disconnect()
})
/** Lleva el scroll a la fila `index` (posición en la lista ya ordenada y filtrada). */
function scrollToIndex(index: number) {
  if (!scroller) return
  const i = rows.value.findIndex((r) => r.type === 'item' && r.index === index)
  if (i >= 0) scroller.scrollTop = offsets.value[i]!
}
const showSkeleton = computed(() => props.loading && !pageItems.value.length)

type ItemProps = ReturnType<typeof slotProps>
type CellProps = ItemProps & { value: any; column: DataTableHeader<T> }
type HeaderProps = { column: DataTableHeader<T>; isSorted: boolean; sortOrder?: 'asc' | 'desc'; toggleSort: () => void; selectAll: (v: boolean) => void; allSelected: boolean; someSelected: boolean }
type FooterProps = { page: number; itemsPerPage: number; pageCount: number; itemsLength: number; start: number; end: number; setPage: (p: number) => void; setItemsPerPage: (n: number) => void }
defineSlots<{
  top?(p: FooterProps): VNode[]
  bottom?(p: FooterProps): VNode[]
  'footer.prepend'?(p: FooterProps): VNode[]
  headers?(p: { columns: DataTableHeader<T>[]; sortBy: SortItem[]; toggleSort: (c: DataTableHeader<T>) => void; selectAll: (v: boolean) => void; allSelected: boolean; someSelected: boolean }): VNode[]
  [k: `header.${string}`]: (p: HeaderProps) => VNode[]
  item?(p: ItemProps): VNode[]
  [k: `item.${string}`]: (p: CellProps) => VNode[]
  'expanded-row'?(p: ItemProps): VNode[]
  'group-header'?(p: { item: { key: string; value: unknown; items: T[] }; columns: Column[]; isGroupOpen: boolean; toggleGroup: () => void }): VNode[]
  'body.prepend'?(p: { columns: Column[] }): VNode[]
  'body.append'?(p: { columns: Column[] }): VNode[]
  'no-data'?(): VNode[]
  loading?(): VNode[]
  tfoot?(p: { columns: Column[] }): VNode[]
}>()

const footer = computed<FooterProps>(() => ({
  page: page.value, itemsPerPage: itemsPerPage.value, pageCount: pageCount.value, itemsLength: total.value,
  start: start.value, end: end.value, setPage, setItemsPerPage,
}))
defineExpose({ toggleSort, selectAll, toggleSelect, toggleExpand, setPage, setItemsPerPage, scrollToIndex })
</script>

<template>
  <AuTable
    ref="tableRef"
    class="au-dt"
    :class="{ 'au-dt--virtual': virtual }"
    :density="density"
    :hover="hover"
    :striped="striped"
    :fixed-header="fixedHeader || virtual"
    :fixed-footer="fixedFooter"
    :height="height ?? (virtual ? 400 : undefined)"
    :data-loading="loading || undefined"
  >
    <template v-if="$slots.top" #top><slot name="top" v-bind="footer" /></template>

    <colgroup>
      <col v-for="c in columns" :key="c.key" :style="{ width: cssSize(c.width), minWidth: cssSize(c.minWidth) }" />
    </colgroup>

    <thead v-if="!hideDefaultHeader">
      <slot
        name="headers"
        :columns="headers" :sort-by="sortBy" :toggle-sort="toggleSort"
        :select-all="selectAll" :all-selected="allSelected" :some-selected="someSelected"
      >
        <tr>
          <th
            v-for="c in columns"
            :key="c.key"
            :class="[`au-dt__th--${c.align ?? 'start'}`, {
              'au-dt__th--sortable': !c.internal && c.sortable !== false,
              'au-dt__th--sorted': isSorted(c.key),
              'au-dt__cell--select': c.internal === 'select',
              'au-dt__cell--expand': c.internal === 'expand',
            }]"
            :aria-sort="isSorted(c.key) ? (sortOrder(c.key) === 'asc' ? 'ascending' : 'descending') : undefined"
            @click="!c.internal && toggleSort(c)"
          >
            <slot
              :name="`header.${c.key}`"
              :column="c" :is-sorted="isSorted(c.key)" :sort-order="sortOrder(c.key)" :toggle-sort="() => toggleSort(c)"
              :select-all="selectAll" :all-selected="allSelected" :some-selected="someSelected"
            >
              <AuCheckbox
                v-if="c.internal === 'select' && selectStrategy !== 'single'"
                :model-value="allSelected" :indeterminate="someSelected" :aria-label="t('selectAll')"
                @update:model-value="(v) => selectAll(!!v)" @click.stop
              />
              <span v-else-if="!c.internal" class="au-dt__th-inner">
                {{ c.title }}
                <span v-if="c.sortable !== false" class="au-dt__sort" :data-on="isSorted(c.key) || undefined">
                  <AuIcon :name="sortIcon(c.key)" :size="12" />
                  <small v-if="multiSort && sortBy.length > 1 && isSorted(c.key)">{{ sortIndex(c.key) + 1 }}</small>
                </span>
              </span>
            </slot>
          </th>
        </tr>
      </slot>
      <tr v-if="loading && pageItems.length" class="au-dt__progress-row" aria-hidden="true">
        <th :colspan="colspan"><span class="au-dt__progress" /></th>
      </tr>
    </thead>

    <tbody>
      <slot name="body.prepend" :columns="columns" />

      <template v-if="showSkeleton">
        <slot name="loading">
          <tr v-for="i in Math.min(perPage, 5)" :key="i" class="au-dt__skeleton">
            <td v-for="c in columns" :key="c.key">
              <span v-if="!c.internal" class="au-skeleton" :style="{ width: `${40 + ((i * 17 + c.key.length * 13) % 50)}%` }" />
            </td>
          </tr>
          <tr class="au-dt__sr"><td :colspan="colspan">{{ loadingText ?? t('loading') }}</td></tr>
        </slot>
      </template>

      <tr v-else-if="!pageItems.length">
        <td :colspan="colspan" class="au-dt__empty"><slot name="no-data">{{ noDataText ?? t('noData') }}</slot></td>
      </tr>

      <template v-else>
      <tr v-if="virtual && padTop" class="au-dt__vpad" aria-hidden="true" :style="{ height: `${padTop}px` }"><td :colspan="colspan" /></tr>
      <template v-for="row in renderRows" :key="row.type === 'group' ? row.id : String(keyOf(row.item))">
        <tr v-if="row.type === 'group'" class="au-dt__group" :data-vkey="virtual ? rowKey(row) : undefined">
          <slot name="group-header" :item="row" :columns="columns" :is-group-open="!closedGroups.has(row.id)" :toggle-group="() => toggleGroup(row.id)">
            <td :colspan="colspan">
              <button type="button" class="au-dt__group-btn" :aria-expanded="!closedGroups.has(row.id)" @click="toggleGroup(row.id)">
                <AuIcon :name="closedGroups.has(row.id) ? 'chevron-right' : 'chevron-down'" :size="14" />
                <span>{{ headers.find((h) => h.key === row.key)?.title ?? row.key }}: <strong>{{ row.value ?? '—' }}</strong></span>
                <span class="au-dt__group-count">{{ row.items.length }}</span>
              </button>
            </td>
          </slot>
        </tr>

        <template v-else>
          <slot name="item" v-bind="slotProps(row.item, row.index)">
            <tr
              v-bind="rowProps?.({ item: row.item, index: row.index })"
              :data-vkey="virtual ? rowKey(row) : undefined"
              :data-selected="isSelected(row.item) || undefined"
              :data-expanded="isExpanded(row.item) || undefined"
              @click="onRowClick($event, row.item, row.index)"
            >
              <td
                v-for="c in columns"
                :key="c.key"
                :class="[`au-dt__td--${c.align ?? 'start'}`, {
                  'au-dt__td--mono': c.mono,
                  'au-dt__td--nowrap': c.nowrap !== false && !c.internal,
                  'au-dt__cell--select': c.internal === 'select',
                  'au-dt__cell--expand': c.internal === 'expand',
                }]"
                @click="c.internal && $event.stopPropagation()"
              >
                <slot :name="`item.${c.key}`" v-bind="slotProps(row.item, row.index)" :value="c.internal ? undefined : valueOf(row.item, c)" :column="c">
                  <AuCheckbox
                    v-if="c.internal === 'select'"
                    :model-value="isSelected(row.item)" :aria-label="t('selectRow')"
                    @update:model-value="toggleSelect(row.item)"
                  />
                  <button
                    v-else-if="c.internal === 'expand'"
                    type="button" class="au-dt__expand" :aria-expanded="isExpanded(row.item)" :aria-label="t('expandRow')"
                    @click="toggleExpand(row.item)"
                  >
                    <AuIcon name="chevron-down" :size="14" />
                  </button>
                  <template v-else>{{ display(row.item, c) }}</template>
                </slot>
              </td>
            </tr>
          </slot>
          <tr v-if="isExpanded(row.item) && $slots['expanded-row']" class="au-dt__expanded" :data-vkey="virtual ? rowKey(row) : undefined">
            <slot name="expanded-row" v-bind="slotProps(row.item, row.index)" />
          </tr>
        </template>
      </template>

      <tr v-if="virtual && padBottom" class="au-dt__vpad" aria-hidden="true" :style="{ height: `${padBottom}px` }"><td :colspan="colspan" /></tr>
      </template>
      <slot name="body.append" :columns="columns" />
    </tbody>

    <tfoot v-if="$slots.tfoot"><slot name="tfoot" :columns="columns" /></tfoot>

    <template v-if="(!hideDefaultFooter && !virtual) || $slots.bottom" #bottom>
      <slot name="bottom" v-bind="footer">
        <div class="au-dt__footer">
          <slot name="footer.prepend" v-bind="footer" />
          <span class="au-dt__spacer" />
          <label class="au-dt__ipp">
            {{ t('rowsPerPage') }}
            <select :value="itemsPerPage" @change="setItemsPerPage(Number(($event.target as HTMLSelectElement).value))">
              <option v-for="opt in itemsPerPageOptions" :key="opt" :value="opt">{{ opt === -1 ? t('all') : opt }}</option>
            </select>
          </label>
          <span class="au-dt__range">{{ total ? t('pageRange', n(start + 1), n(end), n(total)) : t('pageRange', 0, 0, 0).replace(/^0–0/, '0') }}</span>
          <span class="au-dt__nav">
            <button type="button" :aria-label="t('firstPage')" :disabled="page <= 1" @click="setPage(1)"><AuIcon name="chevrons-left" :size="14" /></button>
            <button type="button" :aria-label="t('prevPage')" :disabled="page <= 1" @click="setPage(page - 1)"><AuIcon name="chevron-left" :size="14" /></button>
            <button type="button" :aria-label="t('nextPage')" :disabled="page >= pageCount" @click="setPage(page + 1)"><AuIcon name="chevron-right" :size="14" /></button>
            <button type="button" :aria-label="t('lastPage')" :disabled="page >= pageCount" @click="setPage(pageCount)"><AuIcon name="chevrons-right" :size="14" /></button>
          </span>
        </div>
      </slot>
    </template>
  </AuTable>
</template>

<style>
.au-dt .au-table { table-layout: auto; }
.au-dt__th--sortable { cursor: pointer; }
.au-dt__th--sortable:hover { color: var(--au-text); background: var(--au-bg-hover) !important; }
.au-dt__th--sorted { color: var(--au-text) !important; }
.au-dt__th-inner { display: inline-flex; align-items: center; gap: 4px; }
.au-dt__th--end, .au-dt__td--end { text-align: right !important; }
.au-dt__th--end .au-dt__th-inner { flex-direction: row-reverse; }
.au-dt__th--center, .au-dt__td--center { text-align: center !important; }
.au-dt__sort { display: inline-flex; align-items: center; gap: 1px; color: var(--au-text-disabled); opacity: 0; transition: opacity var(--au-duration-fast) var(--au-ease); }
.au-dt__sort small { font-size: 10px; }
.au-dt__th--sortable:hover .au-dt__sort, .au-dt__sort[data-on] { opacity: 1; }
.au-dt__sort[data-on] { color: var(--au-accent); }
.au-dt__td--nowrap { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 0; }
.au-dt__td--mono { font-family: var(--au-font-mono); font-size: var(--au-text-sm); }
.au-dt__cell--select, .au-dt__cell--expand { width: 36px; padding: 0 0 0 10px !important; }
.au-dt__cell--expand { padding: 0 6px !important; }
.au-dt__cell--select .au-check { min-height: 0; }
.au-dt tbody tr[data-selected] > td { background: var(--au-bg-selected); }
.au-dt__expand { display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.au-dt__expand:hover { background: var(--au-bg-hover); }
.au-dt__expand svg { transition: transform var(--au-duration-medium) var(--au-ease-in-out); }
.au-dt__expand[aria-expanded='true'] svg { transform: rotate(180deg); }
.au-dt__expanded > td { background: var(--au-bg-panel); padding: 12px 16px; height: auto; }
.au-dt__empty { height: 120px !important; text-align: center; color: var(--au-text-secondary); }
.au-dt__skeleton td { background: none !important; }
.au-dt__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.au-dt__group > td { background: var(--au-bg-panel); }
.au-dt__group-btn { display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; color: var(--au-text); cursor: pointer; }
.au-dt__group-count { min-width: 18px; padding: 0 5px; border-radius: var(--au-radius-full); background: var(--au-bg-hover); color: var(--au-text-secondary); font-size: var(--au-text-xs); line-height: 18px; text-align: center; }
.au-dt__progress-row th { height: 0 !important; padding: 0 !important; border: 0 !important; position: relative; }
.au-dt__progress { position: absolute; left: 0; right: 0; top: -1px; height: 2px; overflow: hidden; background: var(--au-accent-subtle); }
.au-dt__progress::after { content: ''; position: absolute; inset: 0; width: 35%; background: var(--au-accent); animation: au-indeterminate 1.1s var(--au-ease) infinite; }
.au-dt[data-loading] tbody { opacity: 0.6; transition: opacity var(--au-duration-fast) var(--au-ease); }
.au-dt__vpad > td { height: auto !important; padding: 0 !important; border: 0 !important; background: none !important; }
.au-dt__footer { display: flex; align-items: center; gap: 16px; min-height: 36px; padding: 0 8px 0 12px; border-top: 1px solid var(--au-border-strong); background: var(--au-bg-panel); color: var(--au-text-secondary); font-size: var(--au-text-sm); flex-wrap: wrap; }
.au-dt__spacer { flex: 1; }
.au-dt__ipp { display: inline-flex; align-items: center; gap: 8px; }
.au-dt__ipp select { height: 22px; padding: 0 4px; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-sm); background: var(--au-bg-input); color: var(--au-text); font: inherit; }
.au-dt__range { font-variant-numeric: tabular-nums; color: var(--au-text); }
.au-dt__nav { display: inline-flex; gap: 2px; }
.au-dt__nav button { display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-icon); cursor: pointer; }
.au-dt__nav button:hover:not(:disabled) { background: var(--au-bg-hover); }
.au-dt__nav button:disabled { color: var(--au-text-disabled); cursor: default; }
</style>
