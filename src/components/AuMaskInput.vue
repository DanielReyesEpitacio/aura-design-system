<script setup lang="ts">
import { computed, nextTick, ref, useId, useSlots, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import type { IconName } from './icons'
import { createMask, type MaskPreset } from './mask'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Campo de texto con máscara: teléfono, tarjeta, fecha, matrícula, códigos.
 * `mask` admite un patrón (`(###) ###-####`) o un nombre (`phone`, `credit-card`, `date`,
 * `time`, `iso-date`…). Símbolos: `#` dígito, `A`/`a` letra, `N`/`n` alfanumérico, `X` cualquiera.
 * Por defecto el `v-model` guarda el texto sin los literales; con `return-masked-value`, tal cual se ve.
 */
const props = withDefaults(
  defineProps<ValidationProps & {
    /** Patrón o nombre de máscara. */
    mask: string | MaskPreset
    /** Guarda en el `v-model` el texto con la máscara aplicada. */
    returnMaskedValue?: boolean
    placeholder?: string
    /** Icono dentro del campo, a la izquierda. */
    prependInnerIcon?: IconName
    /** Botón para vaciar. */
    clearable?: boolean
    required?: boolean
    /** Tipografía monoespaciada. */
    mono?: boolean
  }>(),
  { ...validationDefaults, mono: true },
)
const model = defineModel<string>({ default: '' })
const slots = useSlots()
const id = useId()

const m = computed(() => createMask(props.mask))
const display = ref(m.value.mask(model.value ?? ''))
watch([model, m], () => {
  const next = m.value.mask(model.value ?? '')
  if (next !== display.value) display.value = next
})

const v = useValidation(props, model, { emptyValue: () => '' })
defineExpose({ ...v.expose, isComplete: computed(() => m.value.isComplete(display.value)) })

function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  const atEnd = el.selectionStart === el.value.length
  const masked = m.value.mask(el.value)
  display.value = masked
  el.value = masked
  model.value = props.returnMaskedValue ? masked : m.value.unmask(masked)
  if (atEnd) nextTick(() => el.setSelectionRange(masked.length, masked.length))
}
function clear() {
  display.value = ''
  model.value = ''
}
</script>

<template>
  <div
    class="au-field au-mask-input"
    :class="{ 'au-field--error': v.hasError.value }"
    :data-focused="v.isFocused.value || undefined"
    :data-disabled="v.isDisabled.value || undefined"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <label v-if="label || $slots.label" class="au-field__label" :for="id"><slot name="label" :label="label">{{ label }}</slot></label>
    <div class="au-field__row">
      <slot name="prepend" />
      <div class="au-field__box" :class="{ 'au-field__box--mono': mono }">
        <slot name="prepend-inner"><AuIcon v-if="prependInnerIcon" :name="prependInnerIcon" class="au-field__icon" /></slot>
        <input
          :id="id"
          class="au-field__control"
          :value="display"
          :name="name"
          :placeholder="placeholder"
          :maxlength="m.length"
          :disabled="v.isDisabled.value"
          :readonly="v.isReadonly.value"
          :required="required"
          :aria-invalid="v.hasError.value || undefined"
          inputmode="text"
          autocomplete="off"
          @input="onInput"
        />
        <button v-if="clearable && display && !v.isDisabled.value" type="button" class="au-combo__chip-x" aria-label="Vaciar" @click="clear">
          <AuIcon name="close" :size="14" />
        </button>
        <slot name="append-inner" />
      </div>
      <slot name="append" />
    </div>
    <template v-if="v.showDetails(!!slots.details)">
      <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
      <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
    </template>
  </div>
</template>
