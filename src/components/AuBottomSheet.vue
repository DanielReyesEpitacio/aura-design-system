<script setup lang="ts">
import AuOverlay from './AuOverlay.vue'
import { toUnit } from './util'

/**
 * Panel que sube desde abajo: acciones rápidas en móvil, detalle o formulario corto
 * sin salir de la pantalla. Se cierra al pulsar fuera, con Esc o arrastrando el asa.
 */
withDefaults(
  defineProps<{
    /** Título (también slot `title`). */
    title?: string
    /** Ancho máximo del panel (en pantallas grandes queda centrado). */
    maxWidth?: number | string
    /** Alto máximo. */
    maxHeight?: number | string
    /** Panel más estrecho centrado, como una tarjeta (sin ocupar todo el ancho). */
    inset?: boolean
    /** No se cierra al pulsar fuera ni con Esc. */
    persistent?: boolean
    /** Muestra el asa superior. */
    handle?: boolean
    /** Fondo oscurecido: `true`, `false` o un color CSS. */
    scrim?: boolean | string
  }>(),
  { maxWidth: 640, maxHeight: '85vh', handle: true, scrim: true },
)
const isActive = defineModel<boolean>({ default: false })

let startY: number | undefined
function onPointerdown(e: PointerEvent) {
  startY = e.clientY
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onPointerup(e: PointerEvent) {
  if (startY != null && e.clientY - startY > 60) isActive.value = false
  startY = undefined
}
</script>

<template>
  <AuOverlay v-model="isActive" location="bottom" transition="au-overlay-bottom" :persistent="persistent" :scrim="scrim" content-class="au-bottom-sheet__wrap">
    <template v-if="$slots.activator" #activator="p"><slot name="activator" v-bind="p" /></template>
    <section
      class="au-bottom-sheet"
      :class="{ 'au-bottom-sheet--inset': inset }"
      :style="{ maxWidth: toUnit(maxWidth), maxHeight: toUnit(maxHeight) }"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
    >
      <div v-if="handle" class="au-bottom-sheet__handle" @pointerdown="onPointerdown" @pointerup="onPointerup"><span /></div>
      <header v-if="title || $slots.title" class="au-bottom-sheet__header"><slot name="title">{{ title }}</slot></header>
      <div class="au-bottom-sheet__body"><slot :close="() => (isActive = false)" /></div>
      <footer v-if="$slots.actions" class="au-bottom-sheet__actions"><slot name="actions" :close="() => (isActive = false)" /></footer>
    </section>
  </AuOverlay>
</template>

<style>
.au-bottom-sheet__wrap { width: 100%; display: flex; justify-content: center; }
.au-bottom-sheet {
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  border-radius: var(--au-radius-xl) var(--au-radius-xl) 0 0;
  background: var(--au-bg-elevated);
  color: var(--au-text);
  box-shadow: var(--au-shadow-dialog);
}
.au-bottom-sheet--inset { width: 70%; min-width: min(100%, 360px); }
.au-bottom-sheet__handle { display: grid; place-items: center; height: 20px; cursor: grab; touch-action: none; }
.au-bottom-sheet__handle > span { width: 36px; height: 4px; border-radius: var(--au-radius-full); background: var(--au-border-control); }
.au-bottom-sheet__header { padding: 4px 20px 8px; font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); }
.au-bottom-sheet__body { flex: 1; overflow: auto; padding: 8px 20px 20px; }
.au-bottom-sheet__actions { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--au-border-strong); }
</style>
