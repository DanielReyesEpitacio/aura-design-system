<script setup lang="ts">
import { PopoverRoot, PopoverActivator, PopoverContent } from '@vuetify/v0'

/** Panel flotante anclado a un disparador: filtros, detalles rápidos, formularios cortos. */
withDefaults(defineProps<{ placement?: string; title?: string; width?: number }>(), {
  placement: 'bottom span-right',
  width: 280,
})
const open = defineModel<boolean>({ default: false })
</script>

<template>
  <PopoverRoot v-model="open" :position-area="placement">
    <PopoverActivator as="span" class="au-popover__activator">
      <slot name="activator" :is-active="open" />
    </PopoverActivator>
    <PopoverContent class="au-popover" :style="{ width: `${width}px` }">
      <div v-if="title || $slots.title" class="au-popover__title"><slot name="title">{{ title }}</slot></div>
      <slot :close="() => (open = false)" />
    </PopoverContent>
  </PopoverRoot>
</template>

<style>
.au-popover__activator { display: inline-flex; }
.au-popover {
  margin: 6px !important;
  padding: 12px !important;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated) !important;
  box-shadow: var(--au-shadow-popup);
}
.au-popover:popover-open { display: flex; flex-direction: column; gap: 10px; }
.au-popover__title { font-weight: var(--au-weight-semibold); }
</style>
