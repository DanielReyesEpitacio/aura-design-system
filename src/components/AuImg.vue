<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type CSSProperties } from 'vue'
import AuResponsive from './AuResponsive.vue'
import { roundedValue, type AuRounded, type DimensionProps } from './util'

/**
 * Imagen con carga diferida, proporción fija, imagen de baja resolución mientras carga,
 * degradado encima y estados de carga y error.
 */
export interface ImgProps extends DimensionProps {
  /** URL de la imagen. */
  src?: string
  /** Texto alternativo (accesibilidad). */
  alt?: string
  /** Imagen pequeña que se ve (desenfocada) mientras carga `src`. */
  lazySrc?: string
  srcset?: string
  sizes?: string
  /** Proporción ancho/alto. Sin ella se usa la de la imagen al cargar. */
  aspectRatio?: number | string
  /** Recorta para cubrir la caja (`object-fit: cover`); si no, la imagen se ve entera. */
  cover?: boolean
  /** Degradado CSS encima de la imagen, p. ej. `to top, rgb(0 0 0 / .6), transparent`. */
  gradient?: string
  /** Carga de inmediato aunque no esté en pantalla. */
  eager?: boolean
  /** `object-position`. */
  position?: string
  /** Opciones del IntersectionObserver de la carga diferida. */
  options?: IntersectionObserverInit
  crossorigin?: '' | 'anonymous' | 'use-credentials'
  referrerpolicy?: ReferrerPolicy
  draggable?: boolean | 'true' | 'false'
  /** Se comporta como `inline-flex`. */
  inline?: boolean
  rounded?: AuRounded
  /** Animación al aparecer. `false` la quita. */
  transition?: boolean
  /** Clase de la capa del contenido (slot `default`). */
  contentClass?: string | string[] | Record<string, boolean>
}
const props = withDefaults(defineProps<ImgProps>(), {
  transition: true,
  options: () => ({ root: undefined, rootMargin: '0px', threshold: undefined }),
  draggable: undefined,
})
const emit = defineEmits<{
  /** La imagen empieza a cargar. */
  loadstart: [src: string | undefined]
  /** La imagen terminó de cargar. */
  load: [src: string | undefined]
  /** No se pudo cargar. */
  error: [src: string | undefined]
}>()

const root = ref<InstanceType<typeof AuResponsive>>()
const state = shallowRef<'idle' | 'loading' | 'loaded' | 'error'>('idle')
const naturalRatio = shallowRef<number>()
const visible = shallowRef(props.eager)
let observer: IntersectionObserver | undefined

function load() {
  if (!props.src) return
  state.value = 'loading'
  emit('loadstart', props.src)
  const img = new Image()
  if (props.crossorigin != null) img.crossOrigin = props.crossorigin
  if (props.referrerpolicy) img.referrerPolicy = props.referrerpolicy
  if (props.sizes) img.sizes = props.sizes
  if (props.srcset) img.srcset = props.srcset
  img.onload = () => {
    if (img.naturalWidth && img.naturalHeight) naturalRatio.value = img.naturalWidth / img.naturalHeight
    state.value = 'loaded'
    emit('load', props.src)
  }
  img.onerror = () => {
    state.value = 'error'
    emit('error', props.src)
  }
  img.src = props.src
}

onMounted(() => {
  if (visible.value || typeof IntersectionObserver === 'undefined') {
    visible.value = true
    return load()
  }
  const el = (root.value?.$el as HTMLElement | undefined) ?? undefined
  if (!el) return
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    visible.value = true
    observer?.disconnect()
    load()
  }, props.options)
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => props.src, () => visible.value && load())

const ratio = computed(() => props.aspectRatio ?? naturalRatio.value)
const imgStyle = computed<CSSProperties>(() => ({ objectFit: props.cover ? 'cover' : 'contain', objectPosition: props.position }))
const rootStyle = computed<CSSProperties>(() => ({ borderRadius: roundedValue(props.rounded) }))

defineExpose({
  /** Estado actual de la carga. */
  state,
  /** Ancho / alto naturales de la imagen una vez cargada. */
  naturalRatio,
})
</script>

<template>
  <AuResponsive
    ref="root"
    class="au-img"
    :class="{ 'au-img--transition': transition }"
    :style="rootStyle"
    :aspect-ratio="ratio"
    :width="width"
    :height="height"
    :min-width="minWidth"
    :min-height="minHeight"
    :max-width="maxWidth"
    :max-height="maxHeight"
    :inline="inline"
    :content-class="contentClass"
    role="img"
    :aria-label="alt"
  >
    <template #additional>
      <slot name="sources" />
      <img
        v-if="lazySrc && state !== 'loaded'"
        class="au-img__img au-img__img--preload"
        :src="lazySrc"
        alt=""
        :style="imgStyle"
        aria-hidden="true"
      />
      <img
        v-if="visible && src && state === 'loaded'"
        class="au-img__img"
        :src="src"
        :srcset="srcset"
        :sizes="sizes"
        :alt="alt"
        :draggable="draggable"
        :style="imgStyle"
      />
      <div v-if="gradient" class="au-img__gradient" :style="{ backgroundImage: `linear-gradient(${gradient})` }" />
      <div v-if="state === 'loading' && $slots.placeholder" class="au-img__placeholder"><slot name="placeholder" /></div>
      <div v-if="state === 'error' && $slots.error" class="au-img__error"><slot name="error" /></div>
    </template>
    <slot v-if="$slots.default" />
  </AuResponsive>
</template>

<style>
.au-img { z-index: 0; background: var(--au-bg-sunken); }
.au-img__img,
.au-img__gradient,
.au-img__placeholder,
.au-img__error { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.au-img__placeholder,
.au-img__error { z-index: 0; display: grid; place-items: center; }
.au-img__img--preload { filter: blur(4px); transform: scale(1.02); }
.au-img--transition .au-img__img:not(.au-img__img--preload) { animation: au-img-in var(--au-duration-slow) var(--au-ease-out); }
@keyframes au-img-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .au-img--transition .au-img__img { animation: none; } }
</style>
