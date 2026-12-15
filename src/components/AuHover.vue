<script setup lang="ts">
import { onBeforeUnmount } from 'vue'

/**
 * Componente sin marcado que dice si el ratón está encima de su contenido.
 * Pasa `props` del slot al elemento que quieras vigilar.
 */
const props = withDefaults(
  defineProps<{
    /** Desactiva la detección. */
    disabled?: boolean
    /** Retardo en ms antes de marcar `isHovering = true`. */
    openDelay?: number | string
    /** Retardo en ms antes de volver a `false`. */
    closeDelay?: number | string
  }>(),
  { openDelay: 0, closeDelay: 0 },
)
const isHovering = defineModel<boolean | null>({ default: null })
let timer: ReturnType<typeof setTimeout> | undefined

function schedule(value: boolean) {
  if (props.disabled) return
  clearTimeout(timer)
  const delay = Number(value ? props.openDelay : props.closeDelay)
  if (!delay) return void (isHovering.value = value)
  timer = setTimeout(() => (isHovering.value = value), delay)
}
onBeforeUnmount(() => clearTimeout(timer))

const handlers = {
  onMouseenter: () => schedule(true),
  onMouseleave: () => schedule(false),
}
</script>

<template>
  <slot :is-hovering="!!isHovering" :props="handlers" />
</template>
