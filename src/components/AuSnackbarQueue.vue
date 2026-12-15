<script setup lang="ts">
import { ref, watch } from 'vue'
import AuSnackbar, { type SnackbarProps } from './AuSnackbar.vue'
import AuButton from './AuButton.vue'

/**
 * Cola de avisos: añade elementos al `v-model` (textos u objetos con props de `AuSnackbar`)
 * y se muestran de uno en uno, en orden. Cada aviso sale de la cola al mostrarse.
 */
export type SnackbarQueueItem = string | (SnackbarProps & { [key: string]: unknown })

const props = withDefaults(
  defineProps<SnackbarProps & {
    /** Texto del botón de cerrar (vacío o `false` para no mostrarlo). */
    closeText?: string | false
  }>(),
  { timeout: 5000, variant: 'elevated', location: 'bottom', closeText: 'Cerrar' },
)
const queue = defineModel<SnackbarQueueItem[]>({ default: () => [] })
const current = ref<SnackbarProps & { [key: string]: unknown }>()
const isActive = ref(false)

function showNext() {
  if (isActive.value || !queue.value.length) return
  const [next, ...rest] = queue.value
  queue.value = rest
  current.value = typeof next === 'string' ? { text: next } : next
  isActive.value = true
}
watch(() => queue.value.length, showNext, { immediate: true })
function onClosed() {
  current.value = undefined
  setTimeout(showNext, 150)
}
watch(isActive, (v) => !v && onClosed())
</script>

<template>
  <AuSnackbar v-model="isActive" v-bind="{ ...props, ...current }">
    <template v-if="$slots.text" #text><slot name="text" :item="current" /></template>
    <template #actions="{ close }">
      <slot name="actions" :item="current" :close="close">
        <AuButton v-if="closeText" size="sm" variant="text" @click="close">{{ closeText }}</AuButton>
      </slot>
    </template>
  </AuSnackbar>
</template>
