<script setup lang="ts" generic="T extends Record<string, any>">
import AuDataTable from './AuDataTable.vue'
import { dataTableDefaults, type DataTableProps } from './datatable'

/**
 * Tabla de datos paginada en el backend, como `v-data-table-server`. Misma API y slots que
 * AuDataTable, pero no ordena, busca ni pagina: emite `update:options`
 * ({ page, itemsPerPage, sortBy, groupBy, search }) y tú le pasas la página (`items`),
 * el total (`items-length`) y `loading` mientras llega.
 *
 * ```vue
 * <AuDataTableServer :headers :items="page.items" :items-length="page.total" :loading
 *   :search="q" @update:options="load" />
 * ```
 */
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<DataTableProps<T> & { itemsLength: number }>(), dataTableDefaults)
</script>

<template>
  <AuDataTable v-bind="{ ...$attrs, ...props }">
    <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
  </AuDataTable>
</template>
