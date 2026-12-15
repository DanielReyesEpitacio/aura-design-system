<script setup lang="ts">
import { getCurrentInstance } from 'vue'
import { provideLocale, type AuraMessages } from './locale'

/**
 * Cambia el idioma (y la dirección de escritura) solo para lo que contiene:
 * textos de los componentes, fechas y números. Lo que no fijes se hereda de fuera.
 */
const props = defineProps<{
  /** Idioma de esta zona (`'en'`, `'pt-BR'`…). */
  locale?: string
  /** Idioma de respaldo para claves que falten. */
  fallbackLocale?: string
  /** Textos propios de esta zona, por idioma: `{ en: { noData: 'Nothing here' } }`. */
  messages?: Record<string, Partial<AuraMessages> & { [key: string]: string | undefined }>
  /** Fuerza derecha a izquierda (`true`) o izquierda a derecha (`false`). Sin él, lo decide el idioma. */
  rtl?: boolean
}>()

const instance = getCurrentInstance()
const locale = provideLocale(() => ({
  locale: props.locale,
  fallback: props.fallbackLocale,
  messages: props.messages,
  // Vue convierte en `false` un booleano que no se pasa: aquí «sin pasar» debe heredar.
  rtl: rtlGiven() ? props.rtl : undefined,
}))

function rtlGiven() {
  const p = instance?.vnode.props ?? {}
  return p.rtl !== undefined
}
</script>

<template>
  <div class="au-locale" :class="{ 'au-locale--rtl': locale.isRtl.value }" :dir="locale.isRtl.value ? 'rtl' : 'ltr'" :lang="locale.current.value">
    <slot />
  </div>
</template>

<style>
.au-locale { display: contents; }
</style>
