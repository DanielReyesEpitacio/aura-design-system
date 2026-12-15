<script setup lang="ts">
import { provideDefaults, type AuraDefaults } from './defaults'

/**
 * Cambia los valores por defecto de las props para todo lo que contiene, sin tocar cada componente.
 * Se suma a los de `createAura({ defaults })`: por componente, gana el más cercano.
 */
const props = defineProps<{
  /** Defaults por componente (`{ AuButton: { variant: 'text' } }`) y `global` para todos. */
  defaults?: AuraDefaults
  /** Ignora estos defaults (sigue aplicando los de fuera). */
  disabled?: boolean
}>()

provideDefaults(() => (props.disabled ? undefined : props.defaults))
</script>

<template>
  <slot />
</template>
