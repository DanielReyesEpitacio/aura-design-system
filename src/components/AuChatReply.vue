<script setup lang="ts">
import AuListItem from './AuListItem.vue'
import AuIconBtn from './AuIconBtn.vue'
import { useColorValue, type AuColor } from './color'
import { useLocale } from './locale'

/**
 * Cita de otro mensaje: un `AuListItem` tonal con franja de color, autor y texto.
 * Dentro de AuChatMessage (`#reply`) o encima del composer (`#top`) con `closable`
 * (emite `close`). `@click` para saltar al original.
 *
 * @example
 * <AuChatReply name="Ana" text="¿Revisas el PR #91?" closable @close="respondiendoA = null" />
 */
const props = withDefaults(defineProps<{ name?: string; text?: string; color?: AuColor; closable?: boolean; icon?: boolean }>(), { color: 'primary' })
const emit = defineEmits<{ close: []; click: [e: MouseEvent | KeyboardEvent] }>()
const { t } = useLocale()
const toCss = useColorValue()
</script>

<template>
  <AuListItem
    :title="name"
    :subtitle="text"
    :prepend-icon="icon ? 'reply' : undefined"
    :base-color="color"
    variant="tonal"
    density="compact"
    rounded="sm"
    :style="{ borderLeft: `3px solid ${toCss(color)}`, minWidth: 0 }"
    @click="emit('click', $event)"
  >
    <template v-if="$slots.default" #subtitle><slot /></template>
    <template v-if="closable" #append>
      <AuIconBtn icon="close" size="xs" :aria-label="t('close')" @click.stop="emit('close')" />
    </template>
  </AuListItem>
</template>
