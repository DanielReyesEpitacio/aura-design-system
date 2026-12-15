<script setup lang="ts" generic="T extends Record<string, any>">
import AuDataTable from './AuDataTable.vue'
import { dataTableDefaults, type DataTableProps } from './datatable'

/**
 * Tabla de datos para miles de filas: solo dibuja las que se ven al hacer scroll.
 * Misma API y slots que AuDataTable (orden, búsqueda, selección, grupos, expansión),
 * sin paginación. Necesita un alto (`height`, 400 px por defecto) y deja la cabecera fija.
 *
 * Las filas pueden tener alturas distintas (filas expandidas, grupos): se miden al dibujarse.
 *
 * ```vue
 * <AuDataTableVirtual :headers :items="logs" height="480" show-select />
 * ```
 */
defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<Omit<DataTableProps<T>, 'page' | 'itemsPerPage' | 'itemsPerPageOptions' | 'itemsLength' | 'virtual'>>(), {
  ...dataTableDefaults,
  height: 400,
  overscan: 5,
})
</script>

<template>
  <AuDataTable v-bind="{ ...$attrs, ...props }" virtual>
    <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
  </AuDataTable>
</template>
