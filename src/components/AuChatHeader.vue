<script setup lang="ts">
import AuToolbar from './AuToolbar.vue'
import AuListItem from './AuListItem.vue'
import AuAvatar from './AuAvatar.vue'
import AuIconBtn from './AuIconBtn.vue'
import { useLocale } from './locale'

/**
 * Cabecera de una conversación: `AuToolbar` con un `AuListItem` (avatar con presencia,
 * nombre y línea secundaria) y las acciones en `#append`. `back` añade la flecha de volver
 * (emite `click:back`), útil en móvil.
 *
 * @example
 * <AuChatHeader title="Ana López" subtitle="En línea" status="online" back>
 *   <template #append><AuIconBtn icon="phone" aria-label="Llamar" /></template>
 * </AuChatHeader>
 */
withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    avatar?: string
    /** Nombre para las iniciales del avatar (por defecto, `title`). */
    avatarName?: string
    status?: 'online' | 'away' | 'busy' | 'offline'
    hideAvatar?: boolean
    back?: boolean
    density?: 'default' | 'comfortable' | 'compact' | 'prominent'
  }>(),
  { density: 'comfortable' },
)
const emit = defineEmits<{ 'click:back': [e: MouseEvent] }>()
const { t } = useLocale()
</script>

<template>
  <AuToolbar :density="density">
    <template v-if="back" #prepend>
      <AuIconBtn icon="arrow-left" size="sm" :aria-label="t('chat.back')" @click="emit('click:back', $event)" />
    </template>
    <AuListItem :title="title" :subtitle="subtitle" variant="plain" lines="two" style="flex: 1; min-width: 0">
      <template v-if="!hideAvatar && (title || avatarName || $slots.prepend)" #prepend>
        <slot name="prepend"><AuAvatar :name="avatarName ?? title ?? ''" :src="avatar" :status="status" :size="32" /></slot>
      </template>
      <template v-if="$slots.title" #title><slot name="title" /></template>
      <template v-if="$slots.subtitle" #subtitle><slot name="subtitle" /></template>
    </AuListItem>
    <template v-if="$slots.append" #append><slot name="append" /></template>
  </AuToolbar>
</template>
