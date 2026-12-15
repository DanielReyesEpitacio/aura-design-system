<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useSlots, watch } from 'vue'
import { InputRoot, InputControl, InputError, InputDescription } from '@vuetify/v0'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

export interface TextareaProps extends ValidationProps {
  placeholder?: string
  rows?: number
  maxlength?: number
  required?: boolean
  mono?: boolean
  resize?: boolean
  /** Crece con el texto (sin barra de scroll) hasta `max-rows`. */
  autoGrow?: boolean
  /** Filas máximas con `auto-grow`; pasado ese alto aparece el scroll. */
  maxRows?: number
}
const props = withDefaults(defineProps<TextareaProps>(), { ...validationDefaults, rows: 4, resize: true })
const model = defineModel<string>({ default: '' })
const slots = useSlots()
const length = computed(() => model.value?.length ?? 0)

const v = useValidation(props, model, { emptyValue: () => '' })
const root = ref<HTMLElement | null>(null)
const control = () => root.value?.querySelector('textarea') ?? null
function grow() {
  const el = control()
  if (!props.autoGrow || !el) return
  el.style.height = 'auto'
  const cs = getComputedStyle(el)
  const line = parseFloat(cs.lineHeight) || 20
  const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
  const max = props.maxRows ? line * props.maxRows + pad : Infinity
  el.style.height = `${Math.min(el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), max)}px`
  el.style.overflowY = el.scrollHeight + pad > max ? 'auto' : 'hidden'
}
watch(model, () => nextTick(grow))
onMounted(grow)
defineExpose({ ...v.expose, focus: () => control()?.focus(), blur: () => control()?.blur() })
</script>

<template>
  <InputRoot
    v-slot="{ attrs }"
    :model-value="model ?? ''"
    :label="label"
    :name="name"
    :disabled="v.isDisabled.value"
    :readonly="v.isReadonly.value"
    :required="required"
    :error="v.hasError.value"
    :error-messages="v.shownErrors.value"
    @update:model-value="model = $event"
  >
    <div
      ref="root"
      class="au-textarea"
      :class="{ 'au-textarea--error': v.hasError.value }"
      v-bind="attrs"
      @focusin="v.focusHandlers.onFocusin"
      @focusout="v.focusHandlers.onFocusout"
    >
      <span v-if="label || $slots.label" class="au-textarea__label"><slot name="label" :label="label">{{ label }}</slot></span>
      <InputControl
        as="textarea"
        class="au-textarea__control"
        :class="{ 'au-textarea__control--mono': mono, 'au-textarea__control--fixed': !resize || autoGrow, 'au-textarea__control--grow': autoGrow }"
        :rows="rows"
        :maxlength="maxlength"
        :placeholder="placeholder"
      />
      <div v-if="v.showDetails(!!slots.details || !!maxlength || !!slots.counter)" class="au-textarea__foot">
        <InputError v-if="v.messages.value.type === 'error'" v-slot="{ errors }">
          <AuMessages type="error" :messages="errors" />
        </InputError>
        <InputDescription v-else-if="$slots.details || v.messages.value.list.length">
          <slot name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
        </InputDescription>
        <span v-if="maxlength || $slots.counter" class="au-textarea__count"><slot name="counter" :value="length" :max="maxlength">{{ length }} / {{ maxlength }}</slot></span>
      </div>
    </div>
  </InputRoot>
</template>

<style>
.au-textarea { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-textarea__control {
  width: 100%;
  min-height: 56px;
  padding: 6px 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
  line-height: 1.5;
  resize: vertical;
  outline: 0;
}
.au-textarea__control--fixed { resize: none; }
.au-textarea__control--grow { min-height: 0; }
.au-textarea__control--mono { font-family: var(--au-font-mono); font-size: var(--au-text-sm); }
.au-textarea__control:hover { border-color: var(--au-border-control-hover); }
.au-textarea[data-focused] .au-textarea__control { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-textarea--error .au-textarea__control,
.au-textarea--error[data-focused] .au-textarea__control { border-color: var(--au-error); box-shadow: 0 0 0 1px var(--au-error); }
.au-textarea[data-disabled] .au-textarea__control { background: var(--au-bg-panel); color: var(--au-text-disabled); }
.au-textarea__control::placeholder { color: var(--au-text-disabled); }
.au-textarea__foot { display: flex; gap: 8px; font-size: var(--au-text-sm); }
.au-textarea__count { margin-left: auto; color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
</style>
