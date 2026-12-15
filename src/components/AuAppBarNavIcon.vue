<script setup lang="ts">
import AuButton from './AuButton.vue'
import type { IconName } from './icons'

/** Botón de menú (hamburguesa) para abrir o cerrar el cajón. */
withDefaults(defineProps<{ icon?: IconName; ariaLabel?: string }>(), { icon: 'menu', ariaLabel: 'Mostrar u ocultar el menú' })
</script>

<template>
  <AuButton class="au-appbar-nav-icon" variant="text" icon-only :icon="icon" :aria-label="ariaLabel" />
</template>
