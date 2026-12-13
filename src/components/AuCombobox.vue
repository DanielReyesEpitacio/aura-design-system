<script setup lang="ts" generic="T">
import { computed, useSlots } from 'vue'
import {
  ComboboxRoot,
  ComboboxActivator,
  ComboboxControl,
  ComboboxCue,
  ComboboxContent,
  ComboboxItem,
  ComboboxEmpty,
} from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import type { IconName } from './icons'
import { collapseHooks } from './transitions'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/** Select con búsqueda. Con `multiple` muestra las selecciones como chips. */
const props = withDefaults(
  defineProps<ValidationProps & {
  options: { label: string; value: T; icon?: IconName; hint?: string; disabled?: boolean }[]
  placeholder?: string
  multiple?: boolean
  icon?: IconName
  }>(),
  { ...validationDefaults },
)
const model = defineModel<T | T[] | null>()
const slots = useSlots()
const collapse = collapseHooks('x')

const v = useValidation(props, model, { emptyValue: () => (props.multiple ? [] : null) })
defineExpose(v.expose)

const byValue = computed(() => new Map(props.options.map((o) => [o.value, o])))
const selected = computed(() => (Array.isArray(model.value) ? model.value : []))
const display = (v: unknown) => byValue.value.get(v as T)?.label ?? ''

function remove(v: T) {
  model.value = selected.value.filter((x) => x !== v)
}
function matches(label: string, query: string) {
  return !query || label.toLowerCase().includes(query.toLowerCase())
}
</script>

<template>
  <div
    class="au-combo"
    :class="{ 'au-combo--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <span v-if="label || $slots.label" class="au-combo__label"><slot name="label">{{ label }}</slot></span>
    <ComboboxRoot v-slot="{ query }" v-model="model" :multiple="multiple" :disabled="v.isDisabled.value || v.isReadonly.value" :display-value="multiple ? undefined : display">
      <ComboboxActivator class="au-combo__box" :data-disabled="v.isDisabled.value || undefined">
        <slot name="prepend-inner"><AuIcon v-if="icon" :name="icon" class="au-combo__icon" /></slot>
        <TransitionGroup v-bind="collapse">
        <span v-for="v in multiple ? selected : []" :key="String(v)" class="au-combo__chip-slot">
          <slot name="chip" :item="options.find((o) => o.value === v)" :value="v" :remove="() => remove(v)">
            <span class="au-combo__chip">
              {{ display(v) }}
              <button type="button" class="au-combo__chip-x" aria-label="Quitar" @pointerdown.prevent @click.stop="remove(v)">
                <AuIcon name="close" :size="12" />
              </button>
            </span>
          </slot>
        </span>
        </TransitionGroup>
        <slot v-if="!multiple && model != null && $slots.selection" name="selection" :item="options.find((o) => o.value === model)" :value="model" />
        <ComboboxControl class="au-combo__control" :aria-invalid="v.hasError.value || undefined" :placeholder="multiple && selected.length ? '' : (placeholder ?? 'Buscar…')" />
        <slot name="append-inner" />
        <ComboboxCue class="au-combo__cue"><AuIcon name="chevron-down" /></ComboboxCue>
      </ComboboxActivator>
      <ComboboxContent class="au-combo__popup">
        <slot name="prepend-item" :query="query" />
        <template v-for="(opt, index) in options" :key="String(opt.value)">
          <ComboboxItem
            v-if="matches(opt.label, query)"
            v-slot="{ isSelected }"
            class="au-combo__item"
            :value="opt.value"
            :disabled="opt.disabled"
          >
            <slot name="item" :item="opt" :index="index" :is-selected="isSelected" :query="query">
              <AuIcon :name="isSelected ? 'check' : (opt.icon ?? 'check')" class="au-combo__check" :style="{ visibility: isSelected || opt.icon ? 'visible' : 'hidden' }" />
              <span class="au-combo__item-label"><slot name="item-title" :item="opt" :query="query">{{ opt.label }}</slot></span>
              <span v-if="opt.hint" class="au-combo__hint">{{ opt.hint }}</span>
            </slot>
          </ComboboxItem>
        </template>
        <ComboboxEmpty class="au-combo__empty"><slot name="no-data" :query="query">Sin resultados para «{{ query }}»</slot></ComboboxEmpty>
        <slot name="append-item" :query="query" />
      </ComboboxContent>
    </ComboboxRoot>
    <template v-if="v.showDetails(!!slots.details)">
      <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
      <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
    </template>
  </div>
</template>

<style>
.au-combo { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-combo__box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: var(--au-control-md);
  padding: 2px 4px 2px 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-md);
  background: var(--au-bg-input);
}
.au-combo__box:hover { border-color: var(--au-border-control-hover); }
.au-combo__box:focus-within { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-combo__box[data-disabled] { background: var(--au-bg-panel); color: var(--au-text-disabled); }
.au-combo__icon { color: var(--au-icon); }
.au-combo__control { flex: 1; min-width: 60px; height: 22px; border: 0; outline: 0; padding: 0; background: transparent; }
.au-combo__control::placeholder { color: var(--au-text-disabled); }
.au-combo__cue { display: grid; color: var(--au-icon); cursor: pointer; }
.au-combo--error .au-combo__box,
.au-combo--error .au-combo__box:focus-within { border-color: var(--au-error); box-shadow: 0 0 0 1px var(--au-error); }
.au-combo__chip-slot { display: inline-flex; white-space: nowrap; }
.au-combo__chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 20px;
  padding: 0 2px 0 6px;
  border-radius: var(--au-radius-sm);
  background: var(--au-bg-selected);
  font-size: var(--au-text-sm);
}
.au-combo__chip-x { display: grid; place-items: center; width: 16px; height: 16px; padding: 0; border: 0; border-radius: 2px; background: none; color: var(--au-icon); cursor: pointer; }
.au-combo__chip-x:hover { background: var(--au-bg-pressed); }
.au-combo__popup {
  min-width: anchor-size(width);
  max-height: 300px;
  overflow: auto;
  margin-top: 4px !important;
  padding: 6px !important;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated) !important;
  box-shadow: var(--au-shadow-popup);
}
.au-combo__item { display: flex; align-items: center; gap: 6px; height: var(--au-row); padding: 0 8px 0 4px; border-radius: var(--au-radius-md); cursor: pointer; white-space: nowrap; }
.au-combo__item[data-highlighted], .au-combo__item:hover { background: var(--au-bg-selected); }
.au-combo__item[data-disabled] { color: var(--au-text-disabled); background: none; cursor: default; }
.au-combo__check { color: var(--au-icon); }
.au-combo__item-label { flex: 1; }
.au-combo__hint { padding-left: 16px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-combo__empty { padding: 6px 8px; color: var(--au-text-secondary); }
</style>
