<script setup lang="ts">
import { useId, useSlots } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import type { IconName } from './icons'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Envoltorio de campo con validación para controles propios: añade etiqueta, iconos delante
 * y detrás, reglas, mensajes de error y ayuda, y se registra en `AuForm`.
 * Úsalo para convertir cualquier control (un editor, un selector a medida…) en un campo de formulario.
 */
const props = withDefaults(
  defineProps<ValidationProps & {
    /** Icono fuera del control, a la izquierda. */
    prependIcon?: IconName
    /** Icono fuera del control, a la derecha. */
    appendIcon?: IconName
    /** Etiqueta encima (`vertical`) o a la izquierda (`horizontal`). */
    direction?: 'vertical' | 'horizontal'
    /** Ancho de la etiqueta con `direction="horizontal"`. */
    labelWidth?: string
    /** Alto del campo. */
    density?: 'default' | 'comfortable' | 'compact'
    /** Centra verticalmente los iconos con el control. */
    centerAffix?: boolean
    /** Marca el campo como obligatorio (asterisco). */
    required?: boolean
  }>(),
  { ...validationDefaults, direction: 'vertical', density: 'default', centerAffix: true },
)
const model = defineModel<unknown>()
const emit = defineEmits<{
  /** Pulsación del icono `prependIcon`. */
  'click:prepend': [e: MouseEvent]
  /** Pulsación del icono `appendIcon`. */
  'click:append': [e: MouseEvent]
}>()
const slots = useSlots()
const id = useId()

const v = useValidation(props, model)
defineExpose(v.expose)
</script>

<template>
  <div
    class="au-input"
    :class="[`au-input--${direction}`, `au-input--${density}`, { 'au-input--error': v.hasError.value, 'au-input--center': centerAffix }]"
    :style="labelWidth ? { '--_lw': labelWidth } : undefined"
    :data-disabled="v.isDisabled.value || undefined"
    :data-focused="v.isFocused.value || undefined"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <label v-if="label || $slots.label" class="au-input__label" :for="id">
      <slot name="label" :label="label">{{ label }}</slot><span v-if="required" class="au-form-field__req" aria-hidden="true">*</span>
    </label>
    <div class="au-input__body">
      <div class="au-input__row">
        <div v-if="prependIcon || $slots.prepend" class="au-input__prepend">
          <slot name="prepend"><AuIcon v-if="prependIcon" :name="prependIcon" class="au-input__icon" @click="emit('click:prepend', $event)" /></slot>
        </div>
        <div class="au-input__control">
          <slot
            :id="id"
            :messages-id="`${id}-messages`"
            :is-disabled="v.isDisabled.value"
            :is-readonly="v.isReadonly.value"
            :is-valid="v.isValid.value"
            :is-dirty="v.isDirty.value"
            :is-focused="v.isFocused.value"
            :has-error="v.hasError.value"
            :validate="v.validate"
            :reset="v.reset"
            :reset-validation="v.resetValidation"
          />
        </div>
        <div v-if="appendIcon || $slots.append" class="au-input__append">
          <slot name="append"><AuIcon v-if="appendIcon" :name="appendIcon" class="au-input__icon" @click="emit('click:append', $event)" /></slot>
        </div>
      </div>
      <div v-if="v.showDetails(!!slots.details)" :id="`${id}-messages`" class="au-input__details">
        <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list">
          <template v-if="$slots.message" #default="{ messages }"><slot name="message" :message="messages[0]" /></template>
        </AuMessages>
        <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
      </div>
    </div>
  </div>
</template>

<style>
.au-input { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-input--horizontal { display: grid; grid-template-columns: var(--_lw, 180px) 1fr; gap: 12px; align-items: start; }
.au-input--horizontal .au-input__label { padding-top: 5px; }
.au-input__label { color: var(--au-text); }
.au-input__body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-input__row { display: flex; align-items: flex-start; gap: 8px; }
.au-input--center .au-input__row { align-items: center; }
.au-input__control { flex: 1; min-width: 0; }
.au-input__prepend,
.au-input__append { display: flex; align-items: center; min-height: var(--au-control-md); }
.au-input__icon { color: var(--au-icon); }
.au-input--error .au-input__label { color: var(--au-error); }
.au-input[data-disabled] { color: var(--au-text-disabled); }
</style>
