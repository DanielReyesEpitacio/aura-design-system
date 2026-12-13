<script setup lang="ts">
import { ref } from 'vue'
import AuIcon from './AuIcon.vue'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/** Zona de arrastrar y soltar archivos, con lista de archivos elegidos. */
export interface FileDropProps extends ValidationProps {
  accept?: string
  multiple?: boolean
}
const props = withDefaults(defineProps<FileDropProps>(), { ...validationDefaults, hideDetails: 'auto' })
const files = defineModel<File[]>({ default: () => [] })

const v = useValidation(props, files, { emptyValue: () => [] })
defineExpose(v.expose)

const over = ref(false)
const input = ref<HTMLInputElement>()

function add(list: FileList | null | undefined) {
  if (!list || v.isDisabled.value || v.isReadonly.value) return
  const next = Array.from(list)
  files.value = props.multiple ? [...files.value, ...next] : next.slice(0, 1)
}
function onDrop(e: DragEvent) {
  over.value = false
  add(e.dataTransfer?.files)
}
function remove(i: number) {
  files.value = files.value.filter((_, j) => j !== i)
}
const size = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`)
</script>

<template>
  <div
    class="au-drop-wrap"
    :class="{ 'au-drop-wrap--error': v.hasError.value }"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <span v-if="label || $slots.label" class="au-drop-wrap__label"><slot name="label" :label="label">{{ label }}</slot></span>
    <div
      class="au-drop"
      role="button"
      tabindex="0"
      :data-over="over || undefined"
      :data-disabled="v.isDisabled.value || undefined"
      :aria-invalid="v.hasError.value || undefined"
      @click="input?.click()"
      @keydown.enter.space.prevent="input?.click()"
      @dragover.prevent="over = true"
      @dragleave="over = false"
      @drop.prevent="onDrop"
    >
      <slot :is-over="over" :open="() => input?.click()">
        <slot name="prepend"><AuIcon name="upload" :size="20" class="au-drop__icon" /></slot>
        <span><slot name="title"><strong>Arrastra archivos aquí</strong> o <span class="au-drop__link">búscalos</span></slot></span>
        <span v-if="hint || $slots.details" class="au-drop__hint"><slot name="details">{{ hint }}</slot></span>
      </slot>
      <input ref="input" type="file" hidden :accept="accept" :multiple="multiple" @change="add(($event.target as HTMLInputElement).files)" />
    </div>
    <ul v-if="files.length" class="au-drop__list">
      <li v-for="(f, i) in files" :key="f.name + i" class="au-drop__file">
        <slot name="item" :file="f" :index="i" :size="size(f.size)" :remove="() => remove(i)">
          <AuIcon name="file" class="au-drop__icon" />
          <span class="au-drop__name">{{ f.name }}</span>
          <span class="au-drop__hint">{{ size(f.size) }}</span>
          <button type="button" class="au-drop__x" aria-label="Quitar archivo" @click="remove(i)"><AuIcon name="close" :size="14" /></button>
        </slot>
      </li>
    </ul>
  <!-- la ayuda (hint) va dentro de la zona; debajo, errores y `messages` -->
  <AuMessages v-if="v.showDetails() && (v.messages.value.type === 'error' || !hint)" :type="v.messages.value.type" :messages="v.messages.value.list" />
  </div>
</template>

<style>
.au-drop-wrap { display: flex; flex-direction: column; gap: 8px; }
.au-drop-wrap--error .au-drop { border-color: var(--au-error); }
.au-drop {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 20px 16px;
  border: 1px dashed var(--au-border-control);
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-panel);
  text-align: center;
  cursor: pointer;
  transition: border-color var(--au-duration) var(--au-ease), background-color var(--au-duration) var(--au-ease);
}
.au-drop:hover { border-color: var(--au-border-control-hover); }
.au-drop[data-over] { border-color: var(--au-accent); background: var(--au-accent-subtle); }
.au-drop:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 1px; }
.au-drop[data-disabled] { cursor: default; opacity: 0.6; }
.au-drop__icon { color: var(--au-icon); }
.au-drop__link { color: var(--au-text-link); }
.au-drop__hint { font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-drop__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.au-drop__file { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 4px 0 8px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-md); }
.au-drop__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-drop__x { display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.au-drop__x:hover { background: var(--au-bg-hover); }
</style>
