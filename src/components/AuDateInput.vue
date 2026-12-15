<script setup lang="ts">
import { useLocale } from './locale'
import { computed, ref, useId, useSlots, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import AuPopover from './AuPopover.vue'
import AuDatePicker from './AuDatePicker.vue'
import AuButton from './AuButton.vue'
import type { IconName } from './icons'
import { parseDate, toDate, type DateLike } from './date'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Campo de fecha: se puede escribir (`14/03/2026`) o elegir en el calendario del botón.
 * Admite intervalos (`multiple="range"`) y varias fechas (`multiple`).
 * El `v-model` es un `Date` (o `null`), o un `Date[]` con `multiple`.
 */
const props = withDefaults(
  defineProps<ValidationProps & {
    /** Varias fechas (`true`), intervalo (`'range'`) o máximo de fechas (número). */
    multiple?: boolean | 'range' | number
    min?: DateLike
    max?: DateLike
    /** Fechas elegibles: lista o función. */
    allowedDates?: DateLike[] | ((date: Date) => boolean)
    /** Primer día de la semana: 0 = domingo, 1 = lunes. */
    firstDayOfWeek?: number
    /** Idioma de formato y lectura. Por defecto `es`. */
    locale?: string
    /** Cómo se escribe la fecha en el campo. */
    displayFormat?: (date: Date) => string
    placeholder?: string
    /** Icono del botón del calendario. */
    prependInnerIcon?: IconName
    /** Botón para vaciar. */
    clearable?: boolean
    /** Muestra Cancelar / Aceptar en el calendario (si no, aplica al elegir). */
    showActions?: boolean
    /** Muestra la columna de semana en el calendario. */
    showWeek?: boolean
    required?: boolean
  }>(),
  { ...validationDefaults, multiple: false, firstDayOfWeek: 1, prependInnerIcon: 'calendar' },
)
const model = defineModel<Date | Date[] | null>({ default: null })
// Idioma: la prop `locale` o, si no, el de la app / AuLocaleProvider.
const localeCtx = useLocale()
const lang = computed(() => props.locale ?? localeCtx.current.value)
const slots = useSlots()
const id = useId()
const open = ref(false)

const v = useValidation(props, model, { emptyValue: () => (props.multiple ? [] : null) })
defineExpose(v.expose)

const fmt = (d: Date) =>
  props.displayFormat ? props.displayFormat(d) : d.toLocaleDateString(lang.value, { day: '2-digit', month: '2-digit', year: 'numeric' })
const list = computed(() => (Array.isArray(model.value) ? model.value : model.value ? [model.value] : []))
const text = computed(() => {
  if (!list.value.length) return ''
  if (props.multiple === 'range') return list.value.map(fmt).join(' – ')
  return list.value.map(fmt).join(', ')
})
const draft = ref(text.value)
watch(text, (t) => (draft.value = t))

/** Fecha temporal mientras el calendario está abierto con `show-actions`. */
const pending = ref<Date | Date[] | null>(null)
watch(open, (o) => o && (pending.value = model.value))

const minDate = computed(() => toDate(props.min))
const maxDate = computed(() => toDate(props.max))
function commitText() {
  const raw = draft.value.trim()
  if (!raw) return void (model.value = props.multiple ? [] : null)
  const pieces = props.multiple ? raw.split(props.multiple === 'range' ? /\s+[–-]\s+/ : /\s*[,;]\s*/) : [raw]
  const dates = pieces.map((p) => parseDate(p, lang.value))
  const valid = dates.every((d) => d && (!minDate.value || d >= minDate.value) && (!maxDate.value || d <= maxDate.value))
  if (!valid) return void (draft.value = text.value)
  model.value = props.multiple ? (dates as Date[]) : dates[0]!
}
function onPick(value: Date | Date[] | null) {
  if (props.showActions) return void (pending.value = value)
  model.value = value
  const done = !props.multiple || (props.multiple === 'range' && Array.isArray(value) && value.length === 2)
  if (done) open.value = false
}
function accept() {
  model.value = pending.value
  open.value = false
}
function clear() {
  model.value = props.multiple ? [] : null
}
</script>

<template>
  <div
    class="au-field au-date-input"
    :class="{ 'au-field--error': v.hasError.value }"
    :data-focused="v.isFocused.value || open || undefined"
    :data-disabled="v.isDisabled.value || undefined"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <label v-if="label || $slots.label" class="au-field__label" :for="id"><slot name="label" :label="label">{{ label }}</slot></label>
    <div class="au-field__row">
      <slot name="prepend" />
      <div class="au-field__box">
        <AuPopover v-model="open" placement="bottom span-right" :width="320">
          <template #activator>
            <button type="button" class="au-date-input__toggle" :disabled="v.isDisabled.value || v.isReadonly.value" aria-label="Abrir calendario">
              <AuIcon :name="prependInnerIcon" />
            </button>
          </template>
          <AuDatePicker
            :model-value="showActions ? pending : model"
            :multiple="multiple"
            :min="min"
            :max="max"
            :allowed-dates="allowedDates"
            :first-day-of-week="firstDayOfWeek"
            :locale="lang"
            :show-week="showWeek"
            :border="false"
            hide-header
            width="100%"
            @update:model-value="onPick"
          >
            <template v-if="showActions" #actions>
              <AuButton size="sm" variant="text" @click="open = false">Cancelar</AuButton>
              <AuButton size="sm" color="primary" @click="accept">Aceptar</AuButton>
            </template>
          </AuDatePicker>
        </AuPopover>
        <input
          :id="id"
          v-model="draft"
          class="au-field__control"
          :name="name"
          :placeholder="placeholder ?? (multiple === 'range' ? 'dd/mm/aaaa – dd/mm/aaaa' : 'dd/mm/aaaa')"
          :disabled="v.isDisabled.value"
          :readonly="v.isReadonly.value"
          :required="required"
          :aria-invalid="v.hasError.value || undefined"
          autocomplete="off"
          @change="commitText"
          @keydown.enter.prevent="commitText"
          @keydown.down.prevent="open = true"
        />
        <button v-if="clearable && list.length && !v.isDisabled.value" type="button" class="au-combo__chip-x" aria-label="Vaciar" @click="clear">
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

<style>
.au-date-input__toggle { display: grid; place-items: center; width: 22px; height: 22px; margin-left: -4px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.au-date-input__toggle:hover { background: var(--au-bg-hover); }
.au-date-input .au-popover { padding: 0 !important; }
.au-date-input .au-date-picker { border-radius: inherit; }
</style>
