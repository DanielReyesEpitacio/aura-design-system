<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useDimensions, type DimensionProps } from './util'

/**
 * No pinta su contenido hasta que entra en pantalla. Útil para listas largas, gráficos
 * o bloques pesados al final de la página. Reserva espacio con `min-height`.
 */
const props = withDefaults(
  defineProps<DimensionProps & {
    /** Opciones del IntersectionObserver (p. ej. `{ threshold: .5 }`). */
    options?: IntersectionObserverInit
    /** Etiqueta HTML del contenedor. */
    tag?: string
    /** Nombre de la transición de entrada. `false` la quita. */
    transition?: string | false
  }>(),
  { tag: 'div', transition: 'au-fade', options: () => ({ root: undefined, rootMargin: '0px', threshold: undefined }) },
)
/** `true` cuando ya entró en pantalla (puedes forzarlo). */
const isActive = defineModel<boolean>({ default: false })

const el = ref<HTMLElement>()
const dims = useDimensions(props)
let observer: IntersectionObserver | undefined
onMounted(() => {
  if (isActive.value || !el.value) return
  if (typeof IntersectionObserver === 'undefined') return void (isActive.value = true)
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    isActive.value = true
    observer?.disconnect()
  }, props.options)
  observer.observe(el.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <component :is="tag" ref="el" class="au-lazy" :style="dims">
    <Transition v-if="transition" :name="transition" appear>
      <div v-if="isActive" class="au-lazy__content"><slot /></div>
    </Transition>
    <slot v-else-if="isActive" />
  </component>
</template>

<style>
.au-lazy__content { display: contents; }
</style>
