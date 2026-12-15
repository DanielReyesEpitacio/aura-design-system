<script setup lang="ts">
import { computed } from 'vue'
import AuListItem from './AuListItem.vue'
import AuAvatar from './AuAvatar.vue'
import AuBadge from './AuBadge.vue'
import AuIcon from './AuIcon.vue'
import { useLocale } from './locale'

/**
 * Fila de una lista de conversaciones: un `AuListItem` de dos líneas con `AuAvatar` (presencia),
 * último mensaje, hora y `AuBadge` de no leídos. Úsalo dentro de `AuList` (por ejemplo `nav`).
 * `active` la marca como abierta; `muted` y `pinned` añaden su icono; `typing` cambia el último
 * mensaje por «escribiendo…». `to`/`href` la vuelven enlace; si no, emite `click`.
 *
 * @example
 * <AuList nav>
 *   <AuChatListItem title="Ana López" subtitle="¿Revisas el PR?" time="10:42" :unread="2" status="online" active />
 * </AuList>
 */
const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    avatar?: string
    status?: 'online' | 'away' | 'busy' | 'offline'
    time?: string
    unread?: number
    active?: boolean
    muted?: boolean
    pinned?: boolean
    typing?: boolean
    /** Antepone «Tú:» al último mensaje. */
    own?: boolean
    href?: string
    to?: string
    value?: unknown
    density?: 'default' | 'comfortable' | 'compact'
  }>(),
  { active: undefined },
)
const emit = defineEmits<{ click: [e: MouseEvent | KeyboardEvent] }>()
const { t, n } = useLocale()
const line = computed(() => (props.typing ? t('chat.typingShort') : props.subtitle ? `${props.own ? `${t('chat.you')}: ` : ''}${props.subtitle}` : undefined))
</script>

<template>
  <AuListItem
    :title="title"
    :subtitle="line"
    :value="value ?? title"
    :active="active"
    :href="href"
    :to="to"
    :density="density"
    lines="two"
    link
    @click="emit('click', $event)"
  >
    <template #prepend><slot name="prepend"><AuAvatar :name="title" :src="avatar" :status="status" :size="density === 'compact' ? 28 : 36" /></slot></template>
    <template v-if="typing || $slots.subtitle" #subtitle>
      <slot name="subtitle"><em>{{ line }}</em></slot>
    </template>
    <template #append>
      <span style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px">
        <span style="display: flex; align-items: center; gap: 4px; font-size: var(--au-text-xs); color: var(--au-text-secondary)">
          <AuIcon v-if="pinned" name="pin" :size="12" />
          <AuIcon v-if="muted" name="volume-off" :size="12" />
          {{ time }}
        </span>
        <AuBadge v-if="unread" :color="muted ? 'neutral' : 'primary'" variant="flat">{{ unread > 99 ? '99+' : n(unread) }}</AuBadge>
      </span>
    </template>
  </AuListItem>
</template>
