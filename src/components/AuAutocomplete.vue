<script setup lang="ts" generic="T">
import { computed, defineComponent, useSlots, watch } from 'vue'
import {
  ComboboxRoot,
  ComboboxActivator,
  ComboboxControl,
  ComboboxCue,
  ComboboxContent,
  ComboboxItem,
} from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import AuSpinner from './AuSpinner.vue'
import type { IconName } from './icons'
import { collapseHooks } from './transitions'
import { getPropertyFromItem } from './util'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Select con búsqueda que sólo admite valores de la lista (para escribir valores libres, `AuCombobox`).
 * Trabaja con objetos: `item-title` y `item-value` dicen qué campo se ve y cuál se guarda.
 * Con `multiple` muestra las selecciones como chips. `v-model:search` da el texto buscado
 * (útil para filtrar en el servidor junto con `no-filter` y `loading`).
 */
export interface AutocompleteProps<I> extends ValidationProps {
  /** Elementos: objetos o valores sueltos. */
  items: readonly I[]
  /** Campo con el texto a mostrar (ruta o función). */
  itemTitle?: string | ((item: I) => unknown)
  /** Campo con el valor a guardar (ruta o función). */
  itemValue?: string | ((item: I) => unknown)
  /** Campo con el icono de cada elemento. */
  itemIcon?: string
  /** Campo con el texto secundario de cada elemento. */
  itemSubtitle?: string
  /** El `v-model` guarda los objetos enteros en vez de sus valores. */
  returnObject?: boolean
  /** Varias selecciones (el `v-model` es un array). */
  multiple?: boolean
  /** Muestra las selecciones como chips (por defecto con `multiple`). */
  chips?: boolean
  /** Los chips llevan X para quitarlos. */
  closableChips?: boolean
  /** Botón para vaciar el campo. */
  clearable?: boolean
  placeholder?: string
  /** Icono dentro del campo, a la izquierda. */
  prependInnerIcon?: IconName
  /** Filtro propio: devuelve `true` si el elemento casa con la búsqueda. */
  customFilter?: (title: string, query: string, item: I) => boolean
  /** No filtra en el cliente (los resultados ya vienen filtrados del servidor). */
  noFilter?: boolean
  /** Texto cuando no hay resultados. */
  noDataText?: string
  /** No muestra el aviso de «sin resultados». */
  hideNoData?: boolean
  /** Indicador de carga. */
  loading?: boolean
}
const props = withDefaults(defineProps<AutocompleteProps<T>>(), {
  ...validationDefaults,
  itemTitle: 'title',
  itemValue: 'value',
  itemIcon: 'icon',
  itemSubtitle: 'subtitle',
  noDataText: 'Sin resultados',
  chips: undefined,
})
const model = defineModel<unknown>()
const search = defineModel<string>('search', { default: '' })
const slots = useSlots()
const collapse = collapseHooks('x')

const v = useValidation(props, model, { emptyValue: () => (props.multiple ? [] : null) })
defineExpose(v.expose)

interface Entry { raw: T; title: string; value: unknown; icon?: IconName; subtitle?: string }
const entries = computed<Entry[]>(() =>
  props.items.map((raw) => {
    const isObj = raw != null && typeof raw === 'object'
    const title = String((isObj ? getPropertyFromItem(raw, props.itemTitle) : raw) ?? '')
    const value = props.returnObject ? raw : isObj ? getPropertyFromItem(raw, props.itemValue, title) : raw
    return {
      raw,
      title,
      value,
      icon: isObj ? (getPropertyFromItem(raw, props.itemIcon) as IconName | undefined) : undefined,
      subtitle: isObj ? (getPropertyFromItem(raw, props.itemSubtitle) as string | undefined) : undefined,
    }
  }),
)
const byValue = computed(() => new Map(entries.value.map((e) => [e.value, e])))
const selected = computed(() => (Array.isArray(model.value) ? model.value : model.value == null ? [] : [model.value]))
const showChips = computed(() => props.chips ?? props.multiple)
const display = (value: unknown) => byValue.value.get(value)?.title ?? ''

function matches(e: Entry, query: string) {
  if (props.noFilter || !query) return true
  if (props.customFilter) return props.customFilter(e.title, query, e.raw)
  const q = query.toLowerCase()
  return e.title.toLowerCase().includes(q) || (!!e.subtitle && e.subtitle.toLowerCase().includes(q))
}
function remove(value: unknown) {
  model.value = props.multiple ? selected.value.filter((x) => x !== value) : null
}
function clear() {
  model.value = props.multiple ? [] : null
  search.value = ''
}

/** Sincroniza el texto buscado del combobox con `v-model:search`. */
const SyncQuery = defineComponent({
  props: { query: { type: String, default: '' } },
  emits: ['change'],
  setup(p, { emit: e }) {
    watch(() => p.query, (q) => e('change', q))
    return () => null
  },
})
</script>

<template>
  <div
    class="au-combo au-autocomplete"
    :class="{ 'au-combo--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <span v-if="label || $slots.label" class="au-combo__label"><slot name="label">{{ label }}</slot></span>
    <ComboboxRoot
      v-slot="{ query }"
      :model-value="(model as any)"
      :multiple="multiple"
      strict
      :name="name"
      :disabled="v.isDisabled.value || v.isReadonly.value"
      :display-value="showChips ? undefined : display"
      @update:model-value="model = $event"
    >
      <SyncQuery :query="query" @change="search = $event" />
      <ComboboxActivator class="au-combo__box" :data-disabled="v.isDisabled.value || undefined">
        <slot name="prepend-inner"><AuIcon v-if="prependInnerIcon" :name="prependInnerIcon" class="au-combo__icon" /></slot>
        <TransitionGroup v-if="showChips" v-bind="collapse">
          <span v-for="value in selected" :key="String(value)" class="au-combo__chip-slot">
            <slot name="chip" :item="byValue.get(value)?.raw" :value="value" :remove="() => remove(value)">
              <span class="au-combo__chip">
                {{ display(value) }}
                <button v-if="closableChips || multiple" type="button" class="au-combo__chip-x" aria-label="Quitar" @pointerdown.prevent @click.stop="remove(value)">
                  <AuIcon name="close" :size="12" />
                </button>
              </span>
            </slot>
          </span>
        </TransitionGroup>
        <slot v-else-if="$slots.selection && selected.length" name="selection" :item="byValue.get(selected[0])?.raw" :value="selected[0]" />
        <ComboboxControl
          class="au-combo__control"
          :aria-invalid="v.hasError.value || undefined"
          :placeholder="showChips && selected.length ? '' : (placeholder ?? 'Buscar…')"
        />
        <AuSpinner v-if="loading" :size="14" />
        <button v-if="clearable && selected.length && !v.isDisabled.value" type="button" class="au-combo__chip-x au-autocomplete__clear" aria-label="Vaciar" @pointerdown.prevent @click.stop="clear">
          <slot name="clear"><AuIcon name="close" :size="14" /></slot>
        </button>
        <slot name="append-inner" />
        <ComboboxCue class="au-combo__cue"><AuIcon name="chevron-down" /></ComboboxCue>
      </ComboboxActivator>
      <ComboboxContent class="au-combo__popup">
        <slot name="prepend-item" :query="query" />
        <template v-for="(entry, index) in entries" :key="String(entry.value)">
          <ComboboxItem
            v-if="matches(entry, query)"
            v-slot="{ isSelected }"
            class="au-combo__item"
            :value="entry.value"
            :disabled="!!(entry.raw as any)?.disabled"
          >
            <slot name="item" :item="entry.raw" :index="index" :is-selected="isSelected" :query="query">
              <AuIcon :name="isSelected ? 'check' : (entry.icon ?? 'check')" class="au-combo__check" :style="{ visibility: isSelected || entry.icon ? 'visible' : 'hidden' }" />
              <span class="au-combo__item-label"><slot name="item-title" :item="entry.raw" :query="query">{{ entry.title }}</slot></span>
              <span v-if="entry.subtitle" class="au-combo__hint">{{ entry.subtitle }}</span>
            </slot>
          </ComboboxItem>
        </template>
        <div v-if="!hideNoData && !entries.some((e) => matches(e, query))" class="au-combo__empty">
          <slot name="no-data" :query="query">{{ noDataText }}</slot>
        </div>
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
.au-autocomplete__clear { width: 20px; height: 20px; }
</style>
