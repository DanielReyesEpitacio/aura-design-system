<script setup lang="ts" generic="T">
import { useSlots } from 'vue'
import { RadioGroup, RadioRoot, RadioIndicator } from '@vuetify/v0'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Grupo de radios: una sola opción entre varias. Genera las opciones desde `options`
 * (`{ label, value, disabled? }`) o recibe `AuRadio` en su slot `default`.
 */
const props = withDefaults(
  defineProps<ValidationProps & {
    /** Opciones a generar. */
    options?: { label: string; value: T; disabled?: boolean }[]
    /** Opciones en fila. */
    horizontal?: boolean
  }>(),
  { ...validationDefaults, hideDetails: 'auto', options: () => [] },
)
const model = defineModel<T | null>()
const slots = useSlots()

const v = useValidation(props, model)
defineExpose(v.expose)
</script>

<template>
  <div
    class="au-radio-input"
    :class="{ 'au-radio-input--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
  <RadioGroup
    v-model="model"
    class="au-radio-group"
    :class="{ 'au-radio-group--horizontal': horizontal }"
    :label="label"
    :disabled="v.isDisabled.value || v.isReadonly.value"
    :aria-invalid="v.hasError.value || undefined"
  >
    <span v-if="$slots.label" class="au-radio-group__label"><slot name="label" :label="label" /></span>
    <label
      v-for="(opt, index) in options"
      :key="String(opt.value)"
      class="au-radio"
      :data-disabled="opt.disabled || v.isDisabled.value || undefined"
    >
      <RadioRoot class="au-radio__dot" :value="opt.value" :disabled="opt.disabled">
        <RadioIndicator class="au-radio__inner"><slot name="input" :item="opt" :is-selected="model === opt.value" /></RadioIndicator>
      </RadioRoot>
      <slot name="item" :item="opt" :index="index" :is-selected="model === opt.value"><span>{{ opt.label }}</span></slot>
    </label>
    <slot />
  </RadioGroup>
  <template v-if="v.showDetails(!!slots.details)">
    <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
    <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
  </template>
  </div>
</template>

<style>
.au-radio-input { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.au-radio-input--error .au-radio__dot:not([data-state='checked']) { border-color: var(--au-error); }
.au-radio-group { display: flex; flex-direction: column; gap: 2px; }
.au-radio-group--horizontal { flex-direction: row; gap: 16px; }

.au-radio {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--au-row);
  cursor: pointer;
  user-select: none;
}
.au-radio[data-disabled] { cursor: default; color: var(--au-text-disabled); }

.au-radio__dot {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 1px solid var(--au-border-control);
  border-radius: 50%;
  background: var(--au-bg-input);
  cursor: inherit;
}
.au-radio:hover .au-radio__dot { border-color: var(--au-border-control-hover); }
.au-radio__dot[data-state='checked'] { background: var(--au-accent); border-color: var(--au-accent); }
.au-radio__dot:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--au-bg-canvas), 0 0 0 4px var(--au-focus);
}
.au-radio__dot[data-disabled] { background: var(--au-bg-sunken); border-color: var(--au-border-strong); }
.au-radio__inner {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--au-on-accent);
}
.au-radio-group__label { font-weight: var(--au-weight-medium); }
</style>
