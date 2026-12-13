<script setup lang="ts">
import { useSlots } from 'vue'
import { SwitchRoot, SwitchTrack, SwitchThumb } from '@vuetify/v0'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

const props = withDefaults(defineProps<ValidationProps>(), { ...validationDefaults, hideDetails: 'auto' })
const model = defineModel<boolean>()
const slots = useSlots()

const v = useValidation(props, model, { emptyValue: () => false })
defineExpose(v.expose)
</script>

<template>
  <div
    class="au-switch-input"
    :class="{ 'au-switch-input--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
  <label class="au-switch" :data-disabled="v.isDisabled.value || undefined">
    <slot name="prepend" />
    <SwitchRoot v-model="model" class="au-switch__root" :name="name" :disabled="v.isDisabled.value || v.isReadonly.value" :aria-invalid="v.hasError.value || undefined">
      <SwitchTrack class="au-switch__track">
        <slot name="track" :model-value="model" />
        <SwitchThumb class="au-switch__thumb"><slot name="thumb" :model-value="model" /></SwitchThumb>
      </SwitchTrack>
    </SwitchRoot>
    <span v-if="label || $slots.default || $slots.label"><slot name="label" :label="label"><slot>{{ label }}</slot></slot></span>
    <slot name="append" />
  </label>
  <template v-if="v.showDetails(!!slots.details)">
    <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
    <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
  </template>
  </div>
</template>

<style>
.au-switch-input { display: inline-flex; flex-direction: column; gap: 2px; min-width: 0; }
.au-switch-input--error .au-switch__track { box-shadow: 0 0 0 1px var(--au-error); }
.au-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--au-row);
  cursor: pointer;
  user-select: none;
}
.au-switch[data-disabled] { cursor: default; color: var(--au-text-disabled); }

.au-switch__root {
  padding: 0;
  border: 0;
  background: none;
  border-radius: var(--au-radius-full);
  cursor: inherit;
}
.au-switch__root:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--au-bg-canvas), 0 0 0 4px var(--au-focus);
}
.au-switch__track {
  position: relative;
  display: block;
  width: 28px;
  height: 16px;
  border-radius: var(--au-radius-full);
  background: var(--au-border-control);
  transition: background-color var(--au-duration) var(--au-ease);
}
.au-switch__track[data-state='checked'] { background: var(--au-accent); }
.au-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
  transition: transform var(--au-duration) var(--au-ease);
}
.au-switch__thumb[data-state='checked'] { transform: translateX(12px); }
.au-switch[data-disabled] .au-switch__track { opacity: 0.45; }
</style>
