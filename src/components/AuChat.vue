<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import AuSheet from './AuSheet.vue'

/**
 * Marco de un chat sobre `AuSheet`: cabecera (`#header`), zona de mensajes con scroll
 * (slot `default`) y pie (`#footer`, normalmente AuChatComposer). Es solo presentación:
 * no guarda mensajes ni envía nada; pinta lo que le pases.
 *
 * - `stick-to-bottom` (por defecto): si estabas abajo y aparece contenido nuevo, sigue abajo.
 *   Si habías subido a leer, no te mueve.
 * - `height`, `max-height`, `border` (por defecto), `rounded`, `elevation`, `color`: los de AuSheet.
 * - Expone `scrollToBottom(smooth?)`.
 *
 * @example
 * <AuChat height="480">
 *   <template #header><AuChatHeader title="Ana López" status="online" /></template>
 *   <AuChatMessage v-for="m in mensajes" :key="m.id" v-bind="m" />
 *   <template #footer><AuChatComposer v-model="texto" @submit="enviar" /></template>
 * </AuChat>
 */
const props = withDefaults(
  defineProps<{
    height?: number | string
    maxHeight?: number | string
    stickToBottom?: boolean
    border?: boolean
    rounded?: string | number | boolean
    elevation?: number | string
    color?: string
    /** Texto accesible de la zona de mensajes. */
    label?: string
  }>(),
  { stickToBottom: true, border: true, rounded: undefined },
)
const scroller = ref<HTMLElement | null>(null)
let atBottom = true
let mo: MutationObserver | undefined
let ro: ResizeObserver | undefined

function scrollToBottom(smooth = false) {
  scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
}
function onScroll() {
  const el = scroller.value
  if (el) atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24
}
function keep() {
  if (props.stickToBottom && atBottom) scrollToBottom()
}
onMounted(() => {
  nextTick(() => scrollToBottom())
  if (!scroller.value) return
  mo = new MutationObserver(keep)
  mo.observe(scroller.value, { childList: true, subtree: true, characterData: true })
  ro = new ResizeObserver(keep)
  ro.observe(scroller.value)
})
onBeforeUnmount(() => {
  mo?.disconnect()
  ro?.disconnect()
})
defineExpose({ scrollToBottom })
const sheet = computed(() => ({ height: props.height, maxHeight: props.maxHeight, border: props.border, rounded: props.rounded as any, elevation: props.elevation, color: props.color }))
</script>

<template>
  <AuSheet v-bind="sheet" tag="section" class="au-chat">
    <slot name="header" />
    <div ref="scroller" class="au-chat__messages" role="log" aria-live="polite" :aria-label="label" @scroll.passive="onScroll">
      <div class="au-chat__stream"><slot /></div>
    </div>
    <slot name="footer" />
  </AuSheet>
</template>

<style>
.au-chat { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.au-chat__messages { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.au-chat__stream { display: flex; flex-direction: column; justify-content: flex-end; min-height: 100%; padding: 12px 16px; }
</style>
