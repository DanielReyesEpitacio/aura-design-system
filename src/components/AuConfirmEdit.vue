<script setup lang="ts" generic="T">
import { computed, reactive, toRaw, watch } from 'vue'
import AuButton from './AuButton.vue'

/**
 * Edición con confirmación: trabaja sobre una copia del valor y sólo lo escribe en el
 * `v-model` al pulsar «Aceptar». «Cancelar» descarta los cambios.
 * Ideal para editar dentro de menús, popovers o celdas de tabla.
 */
const props = withDefaults(
  defineProps<{
    /** Texto del botón de confirmar. */
    okText?: string
    /** Texto del botón de cancelar. */
    cancelText?: string
    /** Color de los botones. */
    color?: string
    /** Deshabilita los dos botones (`true`) o sólo los indicados. */
    disabled?: boolean | ('save' | 'cancel')[]
    /** No pinta los botones (los pones tú con `save` / `cancel` del slot). */
    hideActions?: boolean
  }>(),
  { okText: 'Aceptar', cancelText: 'Cancelar', disabled: undefined },
)
const model = defineModel<T>()
const emit = defineEmits<{
  /** Se confirmó; recibe el nuevo valor. */
  save: [value: T | undefined]
  /** Se descartaron los cambios. */
  cancel: []
}>()
defineSlots<{
  default(p: {
    /** Copia editable del valor (usa `v-model="model.value"`). */
    model: { value: T | undefined }
    save: () => void
    cancel: () => void
    /** No hay cambios respecto al valor original. */
    isPristine: boolean
  }): unknown
  actions?(p: { save: () => void; cancel: () => void; isPristine: boolean }): unknown
}>()

const clone = (v: T | undefined): T | undefined => (v == null || typeof v !== 'object' ? v : structuredClone(toRaw(v)))
// Objeto reactivo (no un ref) para que el slot reciba `model.value` editable.
const internal = reactive({ value: clone(model.value) }) as { value: T | undefined }
watch(model, (v) => (internal.value = clone(v)))

const isPristine = computed(() => JSON.stringify(internal.value) === JSON.stringify(model.value))
const isDisabled = (which: 'save' | 'cancel') =>
  props.disabled === true || (Array.isArray(props.disabled) && props.disabled.includes(which)) || (props.disabled === undefined && isPristine.value)

function save() {
  model.value = clone(internal.value)
  emit('save', model.value)
}
function cancel() {
  internal.value = clone(model.value)
  emit('cancel')
}
defineExpose({ save, cancel, isPristine })
</script>

<template>
  <slot :model="internal" :save="save" :cancel="cancel" :is-pristine="isPristine" />
  <div v-if="!hideActions" class="au-confirm-edit__actions">
    <slot name="actions" :save="save" :cancel="cancel" :is-pristine="isPristine">
      <AuButton size="sm" variant="text" :color="color" :disabled="isDisabled('cancel')" @click="cancel">{{ cancelText }}</AuButton>
      <AuButton size="sm" :color="color ?? 'primary'" :disabled="isDisabled('save')" @click="save">{{ okText }}</AuButton>
    </slot>
  </div>
</template>

<style>
.au-confirm-edit__actions { display: flex; justify-content: flex-end; gap: 6px; padding-top: 8px; }
</style>
