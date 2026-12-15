<script setup lang="ts">
import AuWindowItem from './AuWindowItem.vue'
import AuImg from './AuImg.vue'

/**
 * Diapositiva de `AuCarousel`. Con `src` pinta una imagen que cubre toda la diapositiva;
 * el slot `default` va encima (títulos, botones).
 */
defineProps<{
  /** Imagen de fondo. */
  src?: string
  alt?: string
  lazySrc?: string
  /** Degradado CSS sobre la imagen. */
  gradient?: string
  /** La imagen se ve entera en vez de recortarse. */
  contain?: boolean
  /** Valor en el `v-model` del carrusel. Por defecto, su posición. */
  value?: unknown
  disabled?: boolean
  eager?: boolean
  /** Transición al avanzar (nombre CSS o `false`). */
  transition?: string | false
  /** Transición al retroceder. */
  reverseTransition?: string | false
}>()
</script>

<template>
  <AuWindowItem class="au-carousel-item" :value="value" :disabled="disabled" :eager="eager" :transition="transition" :reverse-transition="reverseTransition">
    <AuImg v-if="src" :src="src" :alt="alt" :lazy-src="lazySrc" :gradient="gradient" :cover="!contain" height="100%" eager>
      <template v-if="$slots.placeholder" #placeholder><slot name="placeholder" /></template>
      <slot />
    </AuImg>
    <slot v-else />
  </AuWindowItem>
</template>

<style>
.au-carousel-item > .au-img { height: 100%; }
</style>
