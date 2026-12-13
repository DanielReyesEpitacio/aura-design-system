<script setup lang="ts">
import { cssSize } from './datatable'

/**
 * Tabla simple, como `v-table`: solo estilo. Tú escribes `<thead>`, `<tbody>` y `<tfoot>`.
 * Para datos con orden, búsqueda, selección y paginación usa AuDataTable;
 * para paginar desde el backend, AuDataTableServer.
 */
withDefaults(
  defineProps<{
    density?: 'default' | 'comfortable' | 'compact'
    hover?: boolean
    striped?: boolean
    /** Cabecera fija al hacer scroll (requiere `height`). */
    fixedHeader?: boolean
    fixedFooter?: boolean
    height?: string | number
    /** Sin borde exterior ni esquinas (para meter dentro de una tarjeta). */
    flat?: boolean
  }>(),
  { density: 'default' },
)
defineSlots<{
  default?(): unknown
  top?(): unknown
  bottom?(): unknown
  /** Sustituye al contenedor con scroll y la tabla (para envolverla tú). */
  wrapper?(): unknown
}>()
</script>

<template>
  <div
    class="au-table-wrap"
    :class="[`au-table--${density}`, {
      'au-table--hover': hover,
      'au-table--striped': striped,
      'au-table--sticky': fixedHeader,
      'au-table--sticky-foot': fixedFooter,
      'au-table--flat': flat,
    }]"
  >
    <slot name="top" />
    <slot name="wrapper">
      <div class="au-table__scroll" :style="{ maxHeight: cssSize(height) }">
        <table class="au-table"><slot /></table>
      </div>
    </slot>
    <slot name="bottom" />
  </div>
</template>

<style>
.au-table-wrap {
  --_row: 32px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid var(--au-border-strong);
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-canvas);
  overflow: hidden;
}
.au-table--flat { border: 0; border-radius: 0; }
.au-table--compact { --_row: 26px; }
.au-table--comfortable { --_row: 40px; }
.au-table__scroll { position: relative; overflow: auto; min-height: 0; }
.au-table { width: 100%; border-collapse: separate; border-spacing: 0; font-variant-numeric: tabular-nums; }
.au-table th {
  height: 30px;
  padding: 0 10px;
  border-bottom: 1px solid var(--au-border-strong);
  background: var(--au-bg-panel);
  color: var(--au-text-secondary);
  font-weight: var(--au-weight-medium);
  font-size: var(--au-text-sm);
  text-align: left;
  white-space: nowrap;
  user-select: none;
}
.au-table td {
  height: var(--_row);
  padding: 0 10px;
  border-bottom: 1px solid var(--au-border);
}
.au-table tbody tr:last-child td { border-bottom: 0; }
.au-table tfoot :is(td, th) { border-top: 1px solid var(--au-border-strong); border-bottom: 0; background: var(--au-bg-panel); font-weight: var(--au-weight-medium); }
.au-table--sticky thead th { position: sticky; top: 0; z-index: 2; }
.au-table--sticky-foot tfoot :is(td, th) { position: sticky; bottom: 0; z-index: 2; }
.au-table--hover tbody tr:hover > td { background: var(--au-bg-hover); }
.au-table--striped tbody tr:nth-child(even) > td { background: var(--au-bg-panel); }
</style>
