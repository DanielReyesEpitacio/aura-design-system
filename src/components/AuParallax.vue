<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import AuImg from './AuImg.vue'
import { useMotion } from '../motion'
import { clamp } from './util'

/**
 * Imagen que se desplaza más despacio que la página al hacer scroll (efecto parallax).
 * Con movimiento reducido se queda quieta.
 */
const props = withDefaults(
  defineProps<{
    /** URL de la imagen. */
    src?: string
    alt?: string
    lazySrc?: string
    /** Intensidad: 0 = quieta, 1 = muy marcada. Por defecto 0.5. */
    scale?: number | string
    height?: number | string
    /** Degradado CSS encima de la imagen. */
    gradient?: string
  }>(),
  { scale: 0.5, height: 400 },
)

const motion = useMotion()
const el = ref<InstanceType<typeof AuImg>>()
const offset = shallowRef(0)
let frame = 0

function update() {
  frame = 0
  const node = el.value?.$el as HTMLElement | undefined
  if (!node || motion.reduced.value) return (offset.value = 0)
  const rect = node.getBoundingClientRect()
  const viewport = window.innerHeight
  // −1 cuando entra por abajo, +1 cuando sale por arriba.
  const progress = clamp((viewport - rect.top) / (viewport + rect.height), 0, 1) * 2 - 1
  offset.value = progress * rect.height * 0.5 * clamp(Number(props.scale), 0, 1)
}
const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(update)
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  update()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <AuImg
    ref="el"
    class="au-parallax"
    :src="src"
    :alt="alt"
    :lazy-src="lazySrc"
    :height="height"
    :gradient="gradient"
    cover
    :style="{ '--_parallax': `${offset}px` }"
  >
    <template v-if="$slots.placeholder" #placeholder><slot name="placeholder" /></template>
    <template v-if="$slots.error" #error><slot name="error" /></template>
    <slot />
  </AuImg>
</template>

<style>
.au-parallax .au-img__img { height: 150%; top: -25%; transform: translateY(var(--_parallax, 0)); will-change: transform; }
</style>
