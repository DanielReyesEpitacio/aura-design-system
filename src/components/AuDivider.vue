<script setup lang="ts">
import { computed } from 'vue'
import { useColorValue, type AuColor } from './color'

/**
 * Línea divisoria horizontal o vertical (`vertical`). Con `label` (o slot) pinta el texto
 * en medio de la línea. `color` cambia el color de la línea y del texto.
 *
 * @example
 * <AuDivider />
 * <AuDivider label="Hoy" />
 * <AuDivider label="Mensajes nuevos" color="error" />
 */
const props = defineProps<{ vertical?: boolean; label?: string; color?: AuColor }>()
const toCss = useColorValue()
const style = computed(() => (props.color ? { '--au-divider-color': toCss(props.color) } : undefined))
</script>

<template>
  <div v-if="label || $slots.default" class="au-divider-label" :data-colored="color ? '' : undefined" :style="style" role="separator"><slot>{{ label }}</slot></div>
  <hr v-else class="au-divider" :class="vertical ? 'au-divider--v' : 'au-divider--h'" :style="style" :aria-orientation="vertical ? 'vertical' : 'horizontal'" />
</template>
