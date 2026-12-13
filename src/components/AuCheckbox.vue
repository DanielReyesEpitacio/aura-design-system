<script setup lang="ts">
import { CheckboxRoot, CheckboxIndicator } from '@vuetify/v0'
import { useSlots } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

export interface CheckboxProps extends ValidationProps {
  indeterminate?: boolean
  value?: unknown
}
const props = withDefaults(defineProps<CheckboxProps>(), { ...validationDefaults, hideDetails: 'auto' })
const model = defineModel<boolean>()
const slots = useSlots()

const v = useValidation(props, model, { emptyValue: () => false })
defineExpose(v.expose)
</script>

<template>
  <div
    class="au-check-input"
    :class="{ 'au-check-input--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
  <label class="au-check" :data-disabled="v.isDisabled.value || undefined">
    <slot name="prepend" />
    <CheckboxRoot
      v-model="model"
      class="au-check__box"
      :disabled="v.isDisabled.value || v.isReadonly.value"
      :name="name"
      :aria-invalid="v.hasError.value || undefined"
      :indeterminate="indeterminate"
      :value="value"
    >
      <CheckboxIndicator v-slot="{ isMixed }" class="au-check__mark">
        <slot name="input" :is-mixed="isMixed" :model-value="model"><AuIcon :name="isMixed ? 'minus' : 'check'" :size="14" /></slot>
      </CheckboxIndicator>
    </CheckboxRoot>
    <span v-if="label || $slots.default || $slots.label" class="au-check__label"><slot name="label" :label="label"><slot>{{ label }}</slot></slot></span>
    <slot name="append" />
  </label>
  <template v-if="v.showDetails(!!slots.details)">
    <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
    <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
  </template>
  </div>
</template>

<style>
.au-check-input { display: inline-flex; flex-direction: column; gap: 2px; min-width: 0; }
.au-check-input--error .au-check__box { border-color: var(--au-error); }
.au-check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--au-row);
  cursor: pointer;
  user-select: none;
}
.au-check[data-disabled] { cursor: default; color: var(--au-text-disabled); }

.au-check__box {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-sm);
  background: var(--au-bg-input);
  color: var(--au-on-accent);
  cursor: inherit;
  transition: background-color var(--au-duration) var(--au-ease), border-color var(--au-duration) var(--au-ease);
}
.au-check:hover .au-check__box { border-color: var(--au-border-control-hover); }

.au-check__box[data-state='checked'],
.au-check__box[data-state='indeterminate'] {
  background: var(--au-accent);
  border-color: var(--au-accent);
}
.au-check__box:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--au-bg-canvas), 0 0 0 4px var(--au-focus);
}
.au-check__box[data-disabled] {
  background: var(--au-bg-sunken);
  border-color: var(--au-border-strong);
  color: var(--au-text-disabled);
}
.au-check__mark { display: grid; }
.au-check__mark svg { stroke-width: 1.75; }
</style>
