<script setup lang="ts" generic="T = boolean">
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { useColor, type AuColor } from './color'

/**
 * Casilla sola: sin etiqueta, mensajes ni validación (para tablas, listas o tu propio diseño).
 *
 * - `v-model` es booleano, o `true-value` / `false-value` si quieres otros valores.
 *   Con un array en `v-model` y `value`, añade o quita `value` del array.
 * - `v-model:indeterminate` pinta el guion; al pulsarla se limpia.
 * - `color`, `density` (`default`, `comfortable`, `compact`), `true-icon`, `false-icon`,
 *   `indeterminate-icon`, `readonly`, `disabled`. Pon `aria-label` si no hay texto al lado.
 *
 * @example
 * <AuCheckboxBtn v-model="hecho" aria-label="Hecho" />
 * <AuCheckboxBtn v-model="seleccion" value="api" color="success" />
 */
const props = withDefaults(
  defineProps<{
    value?: unknown
    trueValue?: unknown
    falseValue?: unknown
    color?: AuColor
    density?: 'default' | 'comfortable' | 'compact'
    trueIcon?: IconName
    falseIcon?: IconName
    indeterminateIcon?: IconName
    readonly?: boolean
    disabled?: boolean
    name?: string
  }>(),
  { trueValue: undefined, falseValue: undefined, density: 'default', trueIcon: 'check', indeterminateIcon: 'minus' },
)
const model = defineModel<T | unknown[]>()
const indeterminate = defineModel<boolean>('indeterminate', { default: false })

const onValue = computed(() => (props.trueValue !== undefined ? props.trueValue : props.value !== undefined ? props.value : true))
const offValue = computed(() => (props.falseValue !== undefined ? props.falseValue : false))
const checked = computed(() => {
  const m = model.value
  if (Array.isArray(m)) return m.includes(props.value)
  return m === onValue.value
})
const state = computed(() => (indeterminate.value ? 'indeterminate' : checked.value ? 'checked' : 'unchecked'))

function toggle() {
  if (props.disabled || props.readonly) return
  const next = indeterminate.value ? true : !checked.value
  indeterminate.value = false
  const m = model.value
  if (Array.isArray(m)) model.value = next ? (m.includes(props.value) ? m : [...m, props.value]) : m.filter((v) => v !== props.value)
  else model.value = (next ? onValue.value : offValue.value) as T
}
const colorAttrs = useColor(() => props.color, 'primary')
const icon = computed(() => (state.value === 'indeterminate' ? props.indeterminateIcon : state.value === 'checked' ? props.trueIcon : props.falseIcon))
</script>

<template>
  <span class="au-check-btn" :class="[`au-check-btn--${density}`, colorAttrs.class]" :style="colorAttrs.style" :data-disabled="disabled || undefined">
    <button
      type="button"
      role="checkbox"
      class="au-check__box au-check-btn__box"
      :aria-checked="state === 'indeterminate' ? 'mixed' : checked"
      :aria-readonly="readonly || undefined"
      :disabled="disabled"
      :data-state="state"
      :data-disabled="disabled || undefined"
      @click="toggle"
    >
      <AuIcon v-if="icon" :name="icon" :size="14" class="au-check__mark" />
    </button>
    <input v-if="name" type="hidden" :name="name" :value="checked ? String(Array.isArray(model) ? value : onValue) : ''" />
  </span>
</template>

<style>
.au-check-btn { --_s: 28px; display: inline-grid; place-items: center; width: var(--_s); height: var(--_s); flex: none; border-radius: 50%; }
.au-check-btn--comfortable { --_s: 24px; }
.au-check-btn--compact { --_s: 20px; }
.au-check-btn:not([data-disabled]):hover { background: var(--au-bg-hover); }
.au-check-btn .au-check-btn__box { cursor: pointer; }
.au-check-btn .au-check-btn__box[data-disabled] { cursor: default; }
.au-check-btn .au-check-btn__box:is([data-state='checked'], [data-state='indeterminate']):not([data-disabled]) { background: var(--au-c); border-color: var(--au-c); color: var(--au-c-on); }
.au-check-btn .au-check-btn__box:hover:not([data-disabled]) { border-color: var(--au-border-control-hover); }
</style>
