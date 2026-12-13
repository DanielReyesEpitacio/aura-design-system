<script setup lang="ts">
import { useSlots } from 'vue'
import {
  NumberFieldRoot,
  NumberFieldControl,
  NumberFieldIncrement,
  NumberFieldDecrement,
  NumberFieldError,
  NumberFieldDescription,
} from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

export interface NumberFieldProps extends ValidationProps {
  min?: number
  max?: number
  step?: number
  suffix?: string
  format?: Intl.NumberFormatOptions
}
const props = withDefaults(defineProps<NumberFieldProps>(), { ...validationDefaults })
const model = defineModel<number | null>()
const slots = useSlots()

const v = useValidation(props, model)
defineExpose(v.expose)
</script>

<template>
  <NumberFieldRoot
    v-model="model"
    class="au-number"
    :class="{ 'au-number--error': v.hasError.value }"
    :label="label"
    :name="name"
    :min="min"
    :max="max"
    :step="step"
    :disabled="v.isDisabled.value"
    :readonly="v.isReadonly.value"
    :format="format"
    :error="v.hasError.value"
    :error-messages="v.shownErrors.value"
    clamp
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
      <span v-if="label || $slots.label" class="au-number__label"><slot name="label" :label="label">{{ label }}</slot></span>
      <div class="au-number__box">
        <slot name="prepend-inner" />
        <NumberFieldControl class="au-number__control" />
        <slot name="append-inner"><span v-if="suffix" class="au-number__suffix">{{ suffix }}</span></slot>
        <div class="au-number__spin">
          <NumberFieldIncrement class="au-number__btn" aria-label="Aumentar"><slot name="increment"><AuIcon name="chevron-up" :size="12" /></slot></NumberFieldIncrement>
          <NumberFieldDecrement class="au-number__btn" aria-label="Disminuir"><slot name="decrement"><AuIcon name="chevron-down" :size="12" /></slot></NumberFieldDecrement>
        </div>
      </div>
      <template v-if="v.showDetails(!!slots.details)">
        <NumberFieldError v-if="v.messages.value.type === 'error'" v-slot="{ errors }">
          <AuMessages type="error" :messages="errors" />
        </NumberFieldError>
        <NumberFieldDescription v-else-if="$slots.details || v.messages.value.list.length">
          <slot name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
        </NumberFieldDescription>
      </template>
  </NumberFieldRoot>
</template>

<style>
.au-number { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-number__box {
  display: flex;
  align-items: center;
  height: var(--au-control-md);
  padding-left: 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
  overflow: hidden;
}
.au-number__box:hover { border-color: var(--au-border-control-hover); }
.au-number[data-focused] .au-number__box { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-number--error .au-number__box, .au-number--error[data-focused] .au-number__box { border-color: var(--au-error); box-shadow: 0 0 0 1px var(--au-error); }
.au-number[data-disabled] .au-number__box { background: var(--au-bg-panel); color: var(--au-text-disabled); }
.au-number__control {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  padding: 0;
  background: transparent;
  font-variant-numeric: tabular-nums;
}
.au-number__suffix { padding: 0 6px; color: var(--au-text-secondary); }
.au-number__spin { display: flex; flex-direction: column; align-self: stretch; border-left: 1px solid var(--au-border-strong); }
.au-number__btn {
  flex: 1;
  display: grid;
  place-items: center;
  width: 20px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--au-icon);
  cursor: pointer;
}
.au-number__btn + .au-number__btn { border-top: 1px solid var(--au-border-strong); }
.au-number__btn:hover { background: var(--au-bg-hover); }
.au-number__btn[data-disabled], .au-number__btn:disabled { color: var(--au-text-disabled); cursor: default; background: none; }
</style>
