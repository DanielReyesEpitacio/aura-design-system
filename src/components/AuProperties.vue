<script setup lang="ts">
/**
 * Lista de propiedades clave–valor (paneles de detalle).
 * Slots `label` / `value` para todas las filas, o `label-<key>` / `value-<key>` para una.
 */
defineProps<{ items: { key: string; label: string; value?: string | number; mono?: boolean }[]; columns?: 1 | 2 }>()
</script>

<template>
  <dl class="au-props" :class="{ 'au-props--2': columns === 2 }">
    <div v-for="it in items" :key="it.key" class="au-props__row">
      <dt><slot :name="`label-${it.key}`" :item="it"><slot name="label" :item="it">{{ it.label }}</slot></slot></dt>
      <dd :class="{ 'au-props__mono': it.mono }">
        <slot :name="`value-${it.key}`" :item="it"><slot name="value" :item="it">{{ it.value ?? '—' }}</slot></slot>
      </dd>
    </div>
  </dl>
</template>

<style>
.au-props { display: grid; gap: 0; margin: 0; }
.au-props--2 { grid-template-columns: 1fr 1fr; column-gap: 24px; }
.au-props__row { display: grid; grid-template-columns: minmax(110px, 40%) 1fr; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--au-border); align-items: center; min-height: 32px; }
.au-props dt { color: var(--au-text-secondary); }
.au-props dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.au-props__mono { font-family: var(--au-font-mono); font-size: var(--au-text-sm); }
</style>
