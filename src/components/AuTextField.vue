<script setup lang="ts">
import { useSlots } from 'vue'
import { InputRoot, InputControl, InputDescription, InputError } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import type { IconName } from './icons'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

export interface TextFieldProps extends ValidationProps {
  placeholder?: string
  icon?: IconName
  type?: string
  required?: boolean
  mono?: boolean
}
const props = withDefaults(defineProps<TextFieldProps>(), { ...validationDefaults, type: 'text' })
const model = defineModel<string>({ default: '' })
const slots = useSlots()

const v = useValidation(props, model, { emptyValue: () => '' })
defineExpose(v.expose)
</script>

<template>
  <InputRoot
    v-slot="{ attrs }"
    :model-value="model ?? ''"
    :label="label"
    :name="name"
    :type="type"
    :disabled="v.isDisabled.value"
    :readonly="v.isReadonly.value"
    :required="required"
    :error="v.hasError.value"
    :error-messages="v.shownErrors.value"
    @update:model-value="model = $event"
  >
    <div
      class="au-field"
      :class="{ 'au-field--error': v.hasError.value }"
      v-bind="attrs"
      @focusin="v.focusHandlers.onFocusin"
      @focusout="v.focusHandlers.onFocusout"
    >
      <span v-if="label || $slots.label" class="au-field__label"><slot name="label" :label="label">{{ label }}</slot></span>
      <div class="au-field__row">
        <slot name="prepend" />
        <div class="au-field__box" :class="{ 'au-field__box--mono': mono }">
          <slot name="prepend-inner"><AuIcon v-if="icon" :name="icon" class="au-field__icon" /></slot>
          <InputControl class="au-field__control" :placeholder="placeholder" />
          <slot name="append-inner" />
        </div>
        <slot name="append" />
      </div>
      <template v-if="v.showDetails(!!slots.details)">
        <InputError v-if="v.messages.value.type === 'error'" v-slot="{ errors }">
          <AuMessages type="error" :messages="errors"><template v-if="$slots.message" #default="{ messages }"><slot name="message" :message="messages[0]" /></template></AuMessages>
        </InputError>
        <InputDescription v-else-if="$slots.details || v.messages.value.list.length">
          <slot name="details" :messages="v.messages.value.list">
            <AuMessages type="hint" :messages="v.messages.value.list" />
          </slot>
        </InputDescription>
      </template>
    </div>
  </InputRoot>
</template>

<style>
.au-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-field__label { color: var(--au-text); }

.au-field__box {
  display: flex;
  align-items: center;
  gap: 6px;
  height: var(--au-control-md);
  padding: 0 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
  transition: border-color var(--au-duration) var(--au-ease), box-shadow var(--au-duration) var(--au-ease);
}
.au-field__box:hover { border-color: var(--au-border-control-hover); }
.au-field[data-focused] .au-field__box {
  border-color: var(--au-focus);
  box-shadow: 0 0 0 1px var(--au-focus);
}
.au-field--error .au-field__box,
.au-field--error[data-focused] .au-field__box {
  border-color: var(--au-error);
  box-shadow: 0 0 0 1px var(--au-error);
}
.au-field[data-disabled] .au-field__box {
  background: var(--au-bg-panel);
  border-color: var(--au-border-strong);
  color: var(--au-text-disabled);
}
.au-field__box--mono .au-field__control { font-family: var(--au-font-mono); font-size: var(--au-text-sm); }

.au-field__icon { color: var(--au-icon); }
.au-field__control {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  padding: 0;
  background: transparent;
}
.au-field__control::placeholder { color: var(--au-text-disabled); }
.au-field__row { display: flex; align-items: center; gap: 8px; }
.au-field__row > .au-field__box { flex: 1; min-width: 0; }
</style>
