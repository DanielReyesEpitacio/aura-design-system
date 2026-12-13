<script setup lang="ts">
import { DialogRoot, DialogContent, DialogTitle, DialogClose } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'

/** Panel lateral modal: detalle de un registro, edición sin perder contexto, filtros avanzados. */
withDefaults(defineProps<{ title: string; side?: 'right' | 'left'; width?: number }>(), { side: 'right', width: 420 })
const open = defineModel<boolean>({ default: false })
</script>

<template>
  <DialogRoot v-model="open">
    <DialogContent class="au-drawer" :class="`au-drawer--${side}`" :style="{ width: `${width}px` }" scrim close-on-click-outside>
      <header class="au-drawer__header">
        <slot name="prepend" />
        <DialogTitle class="au-dialog__title"><slot name="title">{{ title }}</slot></DialogTitle>
        <slot name="append" :close="() => (open = false)" />
        <slot name="header-actions" />
        <DialogClose class="au-dialog__x" aria-label="Cerrar"><slot name="close"><AuIcon name="close" /></slot></DialogClose>
      </header>
      <div class="au-drawer__body"><slot :close="() => (open = false)" /></div>
      <footer v-if="$slots.footer || $slots.actions" class="au-drawer__footer">
        <slot name="actions" :close="() => (open = false)"><slot name="footer" :close="() => (open = false)" /></slot>
      </footer>
    </DialogContent>
  </DialogRoot>
</template>

<style>
.au-drawer {
  position: fixed;
  inset: 0 0 0 auto;
  height: 100vh;
  max-height: 100vh;
  max-width: 100vw;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--au-bg-elevated);
  color: var(--au-text);
  box-shadow: var(--au-shadow-dialog);
}
.au-drawer[open] { display: flex; flex-direction: column; }
.au-drawer--left { inset: 0 auto 0 0; }
.au-drawer__header { display: flex; align-items: center; gap: 8px; height: var(--au-header-height); padding: 0 12px 0 20px; border-bottom: 1px solid var(--au-border-strong); }
.au-drawer__header .au-dialog__title { flex: 1; }
.au-drawer__body { flex: 1; overflow: auto; padding: 20px; display: flex; flex-direction: column; gap: 16px; }
.au-drawer__footer { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--au-border-strong); }
</style>
