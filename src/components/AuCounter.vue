<script setup lang="ts">
import { computed } from 'vue'

/**
 * Contador de caracteres u elementos (`12 / 50`). Se pone en rojo al pasar del máximo.
 * Los campos de texto lo usan con su prop `counter`.
 */
const props = withDefaults(
  defineProps<{
    /** Visible. */
    active?: boolean
    /** Máximo. Sin él sólo se muestra el valor. */
    max?: number | string
    /** Valor actual. */
    value?: number | string
    disabled?: boolean
  }>(),
  { active: true, value: 0 },
)
const counter = computed(() => (props.max != null ? `${props.value} / ${props.max}` : String(props.value)))
const over = computed(() => props.max != null && Number(props.value) > Number(props.max))
</script>

<template>
  <Transition name="au-fade">
    <div
      v-show="active"
      class="au-counter"
      :class="{ 'au-counter--error': over, 'au-counter--disabled': disabled }"
      aria-live="polite"
    >
      <slot :counter="counter" :max="max" :value="value">{{ counter }}</slot>
    </div>
  </Transition>
</template>

<style>
.au-counter { flex: none; margin-left: auto; color: var(--au-text-secondary); font-size: var(--au-text-sm); font-variant-numeric: tabular-nums; white-space: nowrap; }
.au-counter--error { color: var(--au-error); }
.au-counter--disabled { color: var(--au-text-disabled); }
</style>
