<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { useDimensions, type DimensionProps } from './util'

/**
 * Caja que mantiene una proporción ancho/alto (vídeos, mapas, imágenes, gráficos).
 * El contenido se coloca encima ocupando toda la caja.
 */
const props = defineProps<DimensionProps & {
  /** Proporción ancho/alto: `16/9`, `1.5`, `'4/3'`… */
  aspectRatio?: number | string
  /** Clase para la capa del contenido. */
  contentClass?: string | string[] | Record<string, boolean>
  /** Se comporta como `inline-flex` (ancho según contenido). */
  inline?: boolean
}>()

const ratio = computed(() => {
  if (props.aspectRatio == null) return undefined
  const s = String(props.aspectRatio)
  if (s.includes('/')) {
    const [w, h] = s.split('/').map(Number)
    return w && h ? w / h : undefined
  }
  return Number(s) || undefined
})
const dims = useDimensions(props)
const sizer = computed<CSSProperties>(() => (ratio.value ? { paddingBottom: `${(1 / ratio.value) * 100}%` } : {}))
</script>

<template>
  <div class="au-responsive" :class="{ 'au-responsive--inline': inline }" :style="dims">
    <div class="au-responsive__sizer" :style="sizer" />
    <slot name="additional" />
    <div v-if="$slots.default" class="au-responsive__content" :class="contentClass"><slot /></div>
  </div>
</template>

<style>
.au-responsive { position: relative; display: flex; flex: 1 0 auto; max-width: 100%; overflow: hidden; }
.au-responsive--inline { display: inline-flex; flex: 0 0 auto; }
.au-responsive__sizer { flex: 1 0 0; pointer-events: none; transition: padding-bottom var(--au-duration-medium) var(--au-ease); }
.au-responsive__content { flex: 1 0 0; max-width: 100%; margin-left: -100%; }
</style>
