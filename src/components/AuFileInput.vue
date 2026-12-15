<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import AuCounter from './AuCounter.vue'
import type { IconName } from './icons'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Campo para elegir archivos con aspecto de campo de texto. Muestra los nombres
 * (o chips con `chips`), el tamaño con `show-size` y el número con `counter`.
 * Para una zona grande de arrastrar y soltar, `AuFileDrop`.
 * El `v-model` es un `File` (o `null`), o un `File[]` con `multiple`.
 */
const props = withDefaults(
  defineProps<ValidationProps & {
    /** Tipos admitidos (`image/*`, `.pdf`…). */
    accept?: string
    /** Varios archivos. */
    multiple?: boolean
    /** Muestra los archivos como chips. */
    chips?: boolean
    /** Muestra el número de archivos (y el tamaño total con `show-size`). */
    counter?: boolean
    /** Muestra el tamaño. `1000` usa kB/MB; `1024` (o `true`) usa KiB/MiB. */
    showSize?: boolean | 1000 | 1024
    /** Botón para vaciar el campo. */
    clearable?: boolean
    placeholder?: string
    /** Icono a la izquierda del campo. `false` lo quita. */
    prependIcon?: IconName | false
    /** Admite soltar archivos encima. */
    dropzone?: boolean
  }>(),
  { ...validationDefaults, prependIcon: 'upload', clearable: true, dropzone: true },
)
const model = defineModel<File | File[] | null>({ default: null })
const emit = defineEmits<{
  /** Pulsación del botón de vaciar. */
  'click:clear': [e: MouseEvent]
}>()
const slots = useSlots()
const id = useId()

const v = useValidation(props, model, { emptyValue: () => (props.multiple ? [] : null) })
defineExpose(v.expose)

const input = ref<HTMLInputElement>()
const over = ref(false)
const files = computed<File[]>(() => (Array.isArray(model.value) ? model.value : model.value ? [model.value] : []))
const base = computed(() => (props.showSize === 1000 ? 1000 : 1024))
function humanSize(bytes: number) {
  const units = base.value === 1000 ? ['B', 'kB', 'MB', 'GB', 'TB'] : ['B', 'KiB', 'MiB', 'GiB', 'TiB']
  let n = bytes
  let i = 0
  while (n >= base.value && i < units.length - 1) {
    n /= base.value
    i++
  }
  return `${i ? n.toFixed(1) : n} ${units[i]}`
}
const totalBytes = computed(() => files.value.reduce((a, f) => a + f.size, 0))
const fileNames = computed(() => files.value.map((f) => f.name))
const describe = (f: File) => (props.showSize ? `${f.name} (${humanSize(f.size)})` : f.name)

function set(list: FileList | File[] | null | undefined) {
  if (!list || v.isDisabled.value || v.isReadonly.value) return
  const arr = Array.from(list)
  model.value = props.multiple ? arr : arr[0] ?? null
}
function open() {
  if (!v.isDisabled.value && !v.isReadonly.value) input.value?.click()
}
function clear(e: MouseEvent) {
  emit('click:clear', e)
  model.value = props.multiple ? [] : null
  if (input.value) input.value.value = ''
}
function remove(i: number) {
  if (!props.multiple) return void (model.value = null)
  model.value = files.value.filter((_, j) => j !== i)
}
function onDrop(e: DragEvent) {
  over.value = false
  if (props.dropzone) set(e.dataTransfer?.files)
}
</script>

<template>
  <div
    class="au-field au-file-input"
    :class="{ 'au-field--error': v.hasError.value, 'au-file-input--over': over }"
    :data-focused="v.isFocused.value || undefined"
    :data-disabled="v.isDisabled.value || undefined"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <label v-if="label || $slots.label" class="au-field__label" :for="id"><slot name="label" :label="label">{{ label }}</slot></label>
    <div class="au-field__row">
      <slot name="prepend"><AuIcon v-if="prependIcon" :name="prependIcon" class="au-field__icon" @click="open" /></slot>
      <div
        class="au-field__box au-file-input__box"
        tabindex="-1"
        @click="open"
        @dragover.prevent="dropzone && (over = true)"
        @dragleave="over = false"
        @drop.prevent="onDrop"
      >
        <slot name="prepend-inner" />
        <div class="au-file-input__selection">
          <slot v-if="files.length" name="selection" :file-names="fileNames" :total-bytes="totalBytes" :total-bytes-readable="humanSize(totalBytes)">
            <template v-if="chips">
              <slot v-for="(f, i) in files" :key="f.name + i" name="chip" :file="f" :index="i" :remove="() => remove(i)">
                <span class="au-combo__chip">{{ describe(f) }}</span>
              </slot>
            </template>
            <span v-else class="au-file-input__names">{{ files.map(describe).join(', ') }}</span>
          </slot>
          <span v-else class="au-file-input__placeholder">{{ placeholder ?? (multiple ? 'Elegir archivos…' : 'Elegir archivo…') }}</span>
        </div>
        <button v-if="clearable && files.length && !v.isDisabled.value" type="button" class="au-combo__chip-x" aria-label="Vaciar" @click.stop="clear">
          <slot name="clear"><AuIcon name="close" :size="14" /></slot>
        </button>
        <slot name="append-inner" />
        <input
          :id="id"
          ref="input"
          class="au-file-input__native"
          type="file"
          :name="name"
          :accept="accept"
          :multiple="multiple"
          :disabled="v.isDisabled.value"
          :aria-invalid="v.hasError.value || undefined"
          @change="set(($event.target as HTMLInputElement).files)"
          @click.stop
        />
      </div>
      <slot name="append" />
    </div>
    <div v-if="v.showDetails(!!slots.details) || counter" class="au-file-input__details">
      <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
      <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
      <slot v-if="counter" name="counter" :count="files.length" :total-bytes="totalBytes">
        <AuCounter :value="showSize ? `${files.length} · ${humanSize(totalBytes)}` : files.length" />
      </slot>
    </div>
  </div>
</template>

<style>
.au-file-input__box { position: relative; cursor: pointer; }
.au-file-input--over .au-file-input__box { border-color: var(--au-focus); background: var(--au-accent-subtle); }
.au-file-input__selection { flex: 1; min-width: 0; display: flex; flex-wrap: nowrap; gap: 4px; overflow: hidden; }
.au-file-input__names { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-file-input__placeholder { color: var(--au-text-disabled); }
.au-file-input__native { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.au-file-input__box:focus-within { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-file-input__details { display: flex; align-items: flex-start; gap: 8px; }
.au-file-input__details > .au-messages { flex: 1; }
</style>
