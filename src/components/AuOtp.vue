<script setup lang="ts">
import { useSlots } from 'vue'
import { OtpRoot, OtpItem } from '@vuetify/v0'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/** Código de un solo uso (verificación en dos pasos, invitaciones). */
export interface OtpProps extends ValidationProps {
  length?: number
  separatorAfter?: number
}
const props = withDefaults(defineProps<OtpProps>(), { ...validationDefaults, length: 6, hideDetails: 'auto' })
const model = defineModel<string>({ default: '' })
defineEmits<{ complete: [value: string] }>()
const slots = useSlots()

const v = useValidation(props, model, { emptyValue: () => '' })
defineExpose(v.expose)
</script>

<template>
  <div
    class="au-otp-input"
    :class="{ 'au-otp-input--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
  <span v-if="label || $slots.label" class="au-otp-input__label"><slot name="label" :label="label">{{ label }}</slot></span>
  <OtpRoot v-slot="{ items }" :model-value="model ?? ''" class="au-otp" :length="length" :disabled="v.isDisabled.value || v.isReadonly.value" :aria-invalid="v.hasError.value || undefined" @update:model-value="model = $event" @complete="$emit('complete', $event)">
    <template v-for="item in items" :key="item.index">
      <OtpItem class="au-otp__cell" :index="item.index" />
      <span v-if="separatorAfter && item.index === separatorAfter - 1" class="au-otp__sep" aria-hidden="true"><slot name="separator">–</slot></span>
    </template>
  </OtpRoot>
  <template v-if="v.showDetails(!!slots.details)">
    <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
    <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
  </template>
  </div>
</template>

<style>
.au-otp-input { display: inline-flex; flex-direction: column; gap: 4px; }
.au-otp-input--error .au-otp__cell { border-color: var(--au-error); }
.au-otp { display: inline-flex; align-items: center; gap: 6px; }
.au-otp__cell {
  width: 36px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
  font-family: var(--au-font-mono);
  font-size: var(--au-text-lg);
  text-align: center;
  outline: 0;
}
.au-otp__cell:hover { border-color: var(--au-border-control-hover); }
.au-otp__cell:focus { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-otp__cell[data-state='filled'] { border-color: var(--au-border-control-hover); }
.au-otp[data-complete] .au-otp__cell { border-color: var(--au-success); }
.au-otp__cell[data-disabled] { background: var(--au-bg-panel); color: var(--au-text-disabled); }
.au-otp__sep { color: var(--au-text-secondary); }
</style>
