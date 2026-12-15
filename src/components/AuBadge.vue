<script setup lang="ts">
import { useColor, type AuColor } from './color'

/** Etiqueta pequeña de estado. `color`: color del tema o CSS; `variant`: tonal (por defecto), flat u outlined. */
const props = withDefaults(defineProps<{ color?: AuColor; variant?: 'tonal' | 'flat' | 'outlined' }>(), {
  color: 'neutral',
  variant: 'tonal',
})
const colorAttrs = useColor(() => props.color)
</script>

<template>
  <span class="au-badge" :class="[`au-badge--${variant}`, colorAttrs.class]" :style="colorAttrs.style"><slot /></span>
</template>

<style>
.au-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: var(--au-radius-md);
  font-size: var(--au-text-xs);
  font-weight: var(--au-weight-medium);
  line-height: 1;
  white-space: nowrap;
}
.au-badge--tonal { background: var(--au-c-subtle); color: var(--au-c-text); box-shadow: inset 0 0 0 1px var(--au-c-border); }
.au-badge--tonal.au-color--neutral { color: var(--au-text-secondary); box-shadow: none; }
.au-badge--flat { background: var(--au-c); color: var(--au-c-on); }
.au-badge--flat.au-color--neutral { background: var(--au-text-secondary); color: var(--au-bg-canvas); }
.au-badge--outlined { color: var(--au-c-text); box-shadow: inset 0 0 0 1px var(--au-c-border); }
</style>
