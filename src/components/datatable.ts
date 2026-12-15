/* Tipos compartidos por AuDataTable y AuDataTableServer. */

export interface DataTableHeader<T = any> {
  /** Identificador de la columna; también nombre del slot `item.<key>` / `header.<key>`. */
  key: string
  title?: string
  /** De dónde sale el valor: una ruta (`'user.name'`) o una función. Por defecto, `key`. */
  value?: string | ((item: T) => unknown)
  align?: 'start' | 'center' | 'end'
  sortable?: boolean
  /** Comparador propio para ordenar esta columna. */
  sort?: (a: unknown, b: unknown) => number
  /** Si la búsqueda mira esta columna (por defecto sí). */
  filterable?: boolean
  width?: string | number
  minWidth?: string | number
  nowrap?: boolean
  /** Tipografía monoespaciada (ids, hashes, cifras). */
  mono?: boolean
  /** Texto a mostrar si no hay slot. */
  format?: (value: any, item: T) => string
}

export interface SortItem {
  key: string
  order: 'asc' | 'desc'
}

/** Lo que AuDataTableServer emite en `update:options` para pedir datos al backend. */
export interface DataTableOptions {
  page: number
  itemsPerPage: number
  sortBy: SortItem[]
  groupBy: SortItem[]
  search: string | undefined
}

export interface DataTableProps<T> {
  headers: DataTableHeader<T>[]
  items: T[]
  /** Valor único de cada fila (selección, expansión, key). Ruta o función. Por defecto `'id'`. */
  itemValue?: string | ((item: T) => unknown)
  /** Filas seleccionadas (sus `itemValue`, o los objetos con `returnObject`). */
  modelValue?: unknown[]
  showSelect?: boolean
  /** `page`: «todo» marca la página; `all`: todos los resultados; `single`: una sola fila. */
  selectStrategy?: 'single' | 'page' | 'all'
  returnObject?: boolean
  sortBy?: SortItem[]
  multiSort?: boolean
  /** No permite quitar el orden (ciclo asc ⇄ desc). */
  mustSort?: boolean
  page?: number
  /** -1 = todas. */
  itemsPerPage?: number
  itemsPerPageOptions?: number[]
  search?: string
  /** Claves en las que busca; por defecto todas las columnas filtrables. */
  filterKeys?: string[]
  customFilter?: (value: unknown, query: string, item: T) => boolean
  expanded?: unknown[]
  showExpand?: boolean
  expandOnClick?: boolean
  groupBy?: SortItem[]
  loading?: boolean
  loadingText?: string
  noDataText?: string
  density?: 'default' | 'comfortable' | 'compact'
  hover?: boolean
  striped?: boolean
  fixedHeader?: boolean
  fixedFooter?: boolean
  height?: string | number
  hideDefaultHeader?: boolean
  hideDefaultFooter?: boolean
  /** Atributos extra para cada `<tr>` (clases, data-*, estilos). */
  rowProps?: (data: { item: T; index: number }) => Record<string, unknown>
  /** Solo AuDataTableServer: total de filas en el backend. */
  itemsLength?: number
  /** Solo AuDataTableVirtual: dibuja solo las filas visibles (sin paginación). */
  virtual?: boolean
  /** AuDataTableVirtual: alto estimado de cada fila en px (por defecto el de la densidad). Las filas se miden al dibujarse. */
  itemHeight?: number
  /** AuDataTableVirtual: filas extra que se dibujan por encima y por debajo de lo visible. */
  overscan?: number
}

export function getPath(obj: any, path: string): unknown {
  if (obj == null) return undefined
  if (path in obj) return obj[path]
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj)
}

/** `360` o `'360'` → `'360px'`; `'50vh'` se queda igual. */
export function cssSize(v?: string | number) {
  if (v == null || v === '') return undefined
  return typeof v === 'number' || /^\d+(\.\d+)?$/.test(v) ? `${v}px` : v
}

export function defaultCompare(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

/** Valores por defecto comunes a AuDataTable y AuDataTableServer. */
export const dataTableDefaults = {
  itemValue: 'id',
  selectStrategy: 'page',
  itemsPerPageOptions: () => [10, 25, 50, 100, -1],
  density: 'default',
  hover: true,
} as const
