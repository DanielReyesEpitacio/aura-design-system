<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'

/**
 * Sólo pinta su contenido en el navegador, después de montar.
 * Úsalo para piezas que dependen de `window` en apps con renderizado en servidor.
 */
const mounted = shallowRef(false)
onMounted(() => (mounted.value = true))
</script>

<template>
  <slot v-if="mounted" />
</template>
