<script setup lang="ts">
import { PaginationRoot, PaginationPrev, PaginationNext, PaginationItem, PaginationEllipsis } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'

/** Paginación numérica. `total` es el número de registros. */
withDefaults(defineProps<{ total: number; perPage?: number; visible?: number; showSummary?: boolean }>(), {
  perPage: 10,
  visible: 7,
})
const page = defineModel<number>({ default: 1 })
</script>

<template>
  <PaginationRoot
    v-slot="{ items, pageStart, pageStop }"
    v-model="page"
    class="au-pagination"
    :size="total"
    :items-per-page="perPage"
    :total-visible="visible"
  >
    <span v-if="showSummary" class="au-pagination__summary">{{ pageStart + 1 }}–{{ pageStop }} de {{ total }}</span>
    <PaginationPrev class="au-pagination__btn" aria-label="Página anterior"><slot name="prev"><AuIcon name="chevron-left" /></slot></PaginationPrev>
    <template v-for="(item, i) in items" :key="i">
      <PaginationEllipsis v-if="item.type === 'ellipsis'" class="au-pagination__ellipsis">…</PaginationEllipsis>
      <PaginationItem v-else class="au-pagination__btn" :value="item.value"><slot name="item" :page="item.value" :is-active="page === item.value">{{ item.value }}</slot></PaginationItem>
    </template>
    <PaginationNext class="au-pagination__btn" aria-label="Página siguiente"><slot name="next"><AuIcon name="chevron-right" /></slot></PaginationNext>
  </PaginationRoot>
</template>

<style>
.au-pagination { display: inline-flex; align-items: center; gap: 2px; }
.au-pagination__summary { margin-right: 12px; color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.au-pagination__btn {
  display: grid;
  place-items: center;
  min-width: var(--au-control-md);
  height: var(--au-control-md);
  padding: 0 6px;
  border: 0;
  border-radius: var(--au-radius-md);
  background: transparent;
  color: var(--au-text);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}
.au-pagination__btn:hover { background: var(--au-bg-hover); }
.au-pagination__btn[data-selected] { background: var(--au-accent); color: var(--au-on-accent); }
.au-pagination__btn[data-disabled], .au-pagination__btn:disabled { color: var(--au-text-disabled); background: none; cursor: default; }
.au-pagination__btn:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 0; }
.au-pagination__ellipsis { min-width: 20px; text-align: center; color: var(--au-text-secondary); }
</style>
