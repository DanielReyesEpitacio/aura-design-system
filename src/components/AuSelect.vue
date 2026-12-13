<script setup lang="ts" generic="T">
import { computed, useSlots } from 'vue'
import {
  SelectRoot,
  SelectActivator,
  SelectValue,
  SelectCue,
  SelectContent,
  SelectItem,
  SelectPlaceholder,
} from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import type { IconName } from './icons'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

export interface SelectOption<V> {
  label: string
  value: V
  icon?: IconName
  hint?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<ValidationProps & {
  options: SelectOption<T>[]
  placeholder?: string
  /** Variante sin borde para barras de herramientas */
  flat?: boolean
  }>(),
  { ...validationDefaults },
)
const model = defineModel<T | null>()
const slots = useSlots()

const v = useValidation(props, model)
defineExpose(v.expose)

const current = computed(() => props.options.find((o) => o.value === model.value))
</script>

<template>
  <div
    class="au-select"
    :class="{ 'au-select--flat': flat, 'au-select--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <span v-if="label || $slots.label" class="au-select__label"><slot name="label">{{ label }}</slot></span>
    <SelectRoot v-model="model" :disabled="v.isDisabled.value || v.isReadonly.value" mandatory>
      <SelectActivator class="au-select__activator" :label="label" :aria-invalid="v.hasError.value || undefined">
        <slot name="prepend-inner" />
        <AuIcon v-if="current?.icon && !$slots.selection" :name="current.icon" class="au-select__lead" />
        <SelectValue class="au-select__value">
          <slot v-if="current" name="selection" :item="current">{{ current.label }}</slot>
        </SelectValue>
        <SelectPlaceholder class="au-select__value au-select__placeholder">
          {{ placeholder ?? 'Seleccionar…' }}
        </SelectPlaceholder>
        <slot name="append-inner" />
        <SelectCue class="au-select__cue">
          <AuIcon name="chevron-down" />
        </SelectCue>
      </SelectActivator>

      <SelectContent class="au-select__popup">
        <slot name="prepend-item" />
        <div v-if="!options.length" class="au-select__empty"><slot name="no-data">Sin opciones</slot></div>
        <SelectItem
          v-for="(opt, index) in options"
          :key="String(opt.value)"
          v-slot="{ isSelected }"
          class="au-select__item"
          :value="opt.value"
          :disabled="opt.disabled"
        >
          <slot name="item" :item="opt" :index="index" :is-selected="isSelected">
            <AuIcon :name="opt.icon ?? 'check'" class="au-select__check" :style="{ visibility: opt.icon || isSelected ? 'visible' : 'hidden' }" />
            <span class="au-select__item-label"><slot name="item-title" :item="opt">{{ opt.label }}</slot></span>
            <span v-if="opt.hint" class="au-select__hint">{{ opt.hint }}</span>
          </slot>
        </SelectItem>
        <slot name="append-item" />
      </SelectContent>
    </SelectRoot>
    <template v-if="v.showDetails(!!slots.details)">
      <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
      <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
    </template>
  </div>
</template>

<style>
.au-select { display: inline-flex; flex-direction: column; gap: 4px; min-width: 0; }

.au-select__activator {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 160px;
  height: var(--au-control-md);
  padding: 0 4px 0 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
  text-align: left;
  cursor: pointer;
}
.au-select__activator:hover { border-color: var(--au-border-control-hover); }
.au-select__activator:focus-visible,
.au-select__activator[data-open] {
  outline: none;
  border-color: var(--au-focus);
  box-shadow: 0 0 0 1px var(--au-focus);
}
.au-select__activator[data-disabled] {
  cursor: default;
  background: var(--au-bg-panel);
  color: var(--au-text-disabled);
  border-color: var(--au-border-strong);
}

/* variante de barra de herramientas */
.au-select--flat .au-select__activator {
  min-width: 0;
  border-color: transparent;
  background: transparent;
  font-weight: var(--au-weight-medium);
}
.au-select--flat .au-select__activator:hover { background: var(--au-bg-hover); }
.au-select--flat .au-select__activator[data-open] { background: var(--au-bg-pressed); box-shadow: none; border-color: transparent; }

.au-select__lead { color: var(--au-icon); }
.au-select__value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-select__placeholder { color: var(--au-text-disabled); }
.au-select__cue { display: grid; color: var(--au-icon); transition: transform var(--au-duration) var(--au-ease); }
.au-select__activator[data-open] .au-select__cue { transform: rotate(180deg); }

.au-select__popup {
  min-width: anchor-size(width);
  max-height: 320px;
  overflow: auto;
  margin-top: 4px !important;
  padding: 6px !important;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated) !important;
  box-shadow: var(--au-shadow-popup);
}
.au-select__item {
  display: flex;
  align-items: center;
  gap: 6px;
  height: var(--au-row);
  padding: 0 8px 0 4px;
  border-radius: var(--au-radius-md);
  cursor: pointer;
  white-space: nowrap;
}
.au-select__item[data-highlighted],
.au-select__item:hover { background: var(--au-bg-selected); }
.au-select__item[data-disabled] { color: var(--au-text-disabled); cursor: default; background: none; }
.au-select__check { color: var(--au-icon); }
.au-select__item-label { flex: 1; }
.au-select--error .au-select__activator,
.au-select--error .au-select__activator[data-open] { border-color: var(--au-error); box-shadow: 0 0 0 1px var(--au-error); }
.au-select__hint { color: var(--au-text-secondary); font-size: var(--au-text-sm); padding-left: 16px; }
.au-select__empty { padding: 6px 10px; color: var(--au-text-secondary); }
</style>
