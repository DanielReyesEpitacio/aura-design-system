<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { useLayout } from './layout'

/**
 * Contenido principal, como `v-main`: deja el hueco que ocupan la barra, los cajones
 * y el pie del layout, y lo ajusta (animado) cuando cambian.
 */
const props = withDefaults(
  defineProps<{
    /** El scroll ocurre dentro de AuMain y no en la ventana (barras y cajones no se mueven). */
    scrollable?: boolean
    tag?: string
  }>(),
  { tag: 'main' },
)

const layout = useLayout()
const styles = computed<CSSProperties>(() => {
  const p = layout?.padding.value
  if (!p) return {}
  return {
    '--au-layout-top': `${p.top}px`,
    '--au-layout-bottom': `${p.bottom}px`,
    '--au-layout-left': `${p.left}px`,
    '--au-layout-right': `${p.right}px`,
  } as CSSProperties
})
</script>

<template>
  <component :is="tag" class="au-main" :class="{ 'au-main--scrollable': props.scrollable }" :style="styles">
    <div v-if="props.scrollable" class="au-main__scroller"><slot /></div>
    <slot v-else />
  </component>
</template>

<style>
.au-main {
  flex: 1 0 auto;
  max-width: 100%;
  min-width: 0;
  padding: var(--au-layout-top, 0px) var(--au-layout-right, 0px) var(--au-layout-bottom, 0px) var(--au-layout-left, 0px);
}
.au-app[data-ready] .au-main,
.au-layout[data-ready] .au-main {
  transition: padding var(--au-duration-slow) var(--au-ease-in-out);
}
.au-main--scrollable {
  position: absolute;
  inset: 0;
  display: flex;
}
.au-main__scroller {
  position: relative;
  flex: 1 1 auto;
  max-width: 100%;
  min-width: 0;
  overflow: auto;
}
</style>
