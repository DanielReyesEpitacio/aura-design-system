<script setup lang="ts">
import { computed } from 'vue'
import { responsive, type GridAlign, type GridAlignContent, type GridJustify } from './grid'

/**
 * Fila de la rejilla, como `v-row`: un contenedor flex que reparte sus `AuCol` en 12 columnas.
 * Las props de alineación aceptan sufijo de punto de corte (`justify-md`, `align-lg`…) y se
 * aplican desde ese ancho en adelante.
 *
 * El espacio entre columnas sale de `--au-grid-gutter` (8px por lado, 16px entre columnas);
 * `dense` lo reduce a 4px y `no-gutters` lo quita.
 */
const props = withDefaults(
  defineProps<{
    /** Medianil reducido (4px por lado). */
    dense?: boolean
    /** Sin medianil entre columnas. */
    noGutters?: boolean
    /** Alineación vertical de las columnas (align-items). */
    align?: GridAlign
    alignSm?: GridAlign
    alignMd?: GridAlign
    alignLg?: GridAlign
    alignXl?: GridAlign
    alignXxl?: GridAlign
    /** Distribución horizontal de las columnas (justify-content). */
    justify?: GridJustify
    justifySm?: GridJustify
    justifyMd?: GridJustify
    justifyLg?: GridJustify
    justifyXl?: GridJustify
    justifyXxl?: GridJustify
    /** Distribución de las líneas cuando las columnas saltan de línea (align-content). */
    alignContent?: GridAlignContent
    alignContentSm?: GridAlignContent
    alignContentMd?: GridAlignContent
    alignContentLg?: GridAlignContent
    alignContentXl?: GridAlignContent
    alignContentXxl?: GridAlignContent
    tag?: string
  }>(),
  { tag: 'div' },
)

const layout = computed(() => {
  const p = props as unknown as Record<string, unknown>
  const parts = [
    responsive(p, 'align', 'row-align', 'au-row'),
    responsive(p, 'justify', 'row-justify', 'au-row'),
    responsive(p, 'alignContent', 'row-align-content', 'au-row'),
  ]
  return {
    classes: parts.flatMap((x) => x.classes),
    style: Object.assign({}, ...parts.map((x) => x.style)) as Record<string, string>,
  }
})
</script>

<template>
  <component
    :is="tag"
    class="au-row"
    :class="[layout.classes, { 'au-row--dense': dense, 'au-row--no-gutters': noGutters }]"
    :style="layout.style"
  >
    <slot />
  </component>
</template>

<style>
:root { --au-grid-gutter: var(--au-space-2); --au-grid-gutter-dense: var(--au-space-1); }

.au-row {
  --au-gutter: var(--au-grid-gutter);
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  margin: calc(var(--au-gutter) * -1);
}
.au-row--dense { --au-gutter: var(--au-grid-gutter-dense); }
.au-row--no-gutters { --au-gutter: 0px; }
/* Cada columna lee el medianil de su fila. */
.au-row > .au-col { padding: var(--au-gutter); }

.au-row--row-align { align-items: var(--au-row-align); }
.au-row--row-justify { justify-content: var(--au-row-justify); }
.au-row--row-align-content { align-content: var(--au-row-align-content); }
@media (min-width: 600px) {
  .au-row--row-align-sm { align-items: var(--au-row-align-sm); }
  .au-row--row-justify-sm { justify-content: var(--au-row-justify-sm); }
  .au-row--row-align-content-sm { align-content: var(--au-row-align-content-sm); }
}
@media (min-width: 960px) {
  .au-row--row-align-md { align-items: var(--au-row-align-md); }
  .au-row--row-justify-md { justify-content: var(--au-row-justify-md); }
  .au-row--row-align-content-md { align-content: var(--au-row-align-content-md); }
}
@media (min-width: 1280px) {
  .au-row--row-align-lg { align-items: var(--au-row-align-lg); }
  .au-row--row-justify-lg { justify-content: var(--au-row-justify-lg); }
  .au-row--row-align-content-lg { align-content: var(--au-row-align-content-lg); }
}
@media (min-width: 1920px) {
  .au-row--row-align-xl { align-items: var(--au-row-align-xl); }
  .au-row--row-justify-xl { justify-content: var(--au-row-justify-xl); }
  .au-row--row-align-content-xl { align-content: var(--au-row-align-content-xl); }
}
@media (min-width: 2560px) {
  .au-row--row-align-xxl { align-items: var(--au-row-align-xxl); }
  .au-row--row-justify-xxl { justify-content: var(--au-row-justify-xxl); }
  .au-row--row-align-content-xxl { align-content: var(--au-row-align-content-xxl); }
}
</style>
