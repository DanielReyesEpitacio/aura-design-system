<script setup lang="ts">
import AuTag from './AuTag.vue'
import AuIconBtn from './AuIconBtn.vue'
import { useLocale } from './locale'

export interface ChatReaction {
  emoji: string
  count: number
  /** Ya la puso el usuario actual (se resalta). */
  active?: boolean
  /** Texto del tooltip: quién reaccionó. */
  label?: string
}

/**
 * Fila de reacciones: un `AuTag` por emoji (seleccionado si `active`) y un `AuIconBtn` «+»
 * (`addable`). Solo pinta y avisa: `toggle` con el emoji pulsado y `add` con el «+».
 *
 * @example
 * <AuChatReactions :items="[{ emoji: '👍', count: 3, active: true }, { emoji: '🎉', count: 1 }]" addable @toggle="alternar" />
 */
withDefaults(defineProps<{ items?: ChatReaction[]; addable?: boolean; readonly?: boolean; color?: string }>(), { items: () => [], color: 'primary' })
const emit = defineEmits<{ toggle: [emoji: string]; add: [e: MouseEvent] }>()
const { t } = useLocale()
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px">
    <AuTag
      v-for="r in items"
      :key="r.emoji"
      :text="`${r.emoji} ${r.count}`"
      :selected="!!r.active"
      :color="r.active ? color : undefined"
      :clickable="!readonly"
      :title="r.label"
      :aria-pressed="!!r.active"
      @click="!readonly && emit('toggle', r.emoji)"
    />
    <AuIconBtn v-if="addable && !readonly" icon="smile" size="xs" variant="outlined" :aria-label="t('chat.react')" @click="emit('add', $event)" />
  </div>
</template>
