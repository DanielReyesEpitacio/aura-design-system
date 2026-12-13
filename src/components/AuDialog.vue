<script setup lang="ts">
import { DialogRoot, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'

/** Diálogo modal: cabecera, cuerpo y pie con acciones alineadas a la derecha. */
withDefaults(defineProps<{ title: string; description?: string; width?: number }>(), { width: 480 })
const open = defineModel<boolean>({ default: false })
</script>

<template>
  <DialogRoot v-model="open">
    <slot name="activator" :is-active="open" :open="() => (open = true)" />
    <DialogContent class="au-dialog" :style="{ width: `${width}px` }" scrim>
      <slot name="header" :close="() => (open = false)">
        <header class="au-dialog__header">
          <slot name="prepend" />
          <DialogTitle class="au-dialog__title"><slot name="title">{{ title }}</slot></DialogTitle>
          <slot name="append" :close="() => (open = false)" />
          <DialogClose class="au-dialog__x" aria-label="Cerrar">
            <slot name="close"><AuIcon name="close" /></slot>
          </DialogClose>
        </header>
      </slot>
      <div class="au-dialog__body">
        <DialogDescription v-if="description || $slots.text" class="au-dialog__description"><slot name="text">{{ description }}</slot></DialogDescription>
        <slot :is-active="open" :close="() => (open = false)" />
      </div>
      <footer v-if="$slots.footer || $slots.actions" class="au-dialog__footer">
        <slot name="actions" :close="() => (open = false)"><slot name="footer" :close="() => (open = false)" /></slot>
      </footer>
    </DialogContent>
  </DialogRoot>
</template>

<style>
.au-dialog {
  max-width: calc(100vw - 32px);
  padding: 0;
  border: 0;
  border-radius: var(--au-radius-xl);
  background: var(--au-bg-elevated);
  color: var(--au-text);
  box-shadow: var(--au-shadow-dialog);
}

.au-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 12px 6px 20px;
}
.au-dialog__title { margin: 0; font-size: var(--au-text-md); font-weight: var(--au-weight-semibold); }
.au-dialog__x {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--au-radius-md);
  background: transparent;
  color: var(--au-icon);
  cursor: pointer;
}
.au-dialog__x:hover { background: var(--au-bg-hover); }

.au-dialog__body { display: flex; flex-direction: column; gap: 12px; padding: 6px 20px 16px; }
.au-dialog__description { margin: 0; color: var(--au-text-secondary); }

.au-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px 16px;
}
</style>
