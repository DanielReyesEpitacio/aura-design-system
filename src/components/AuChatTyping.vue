<script setup lang="ts">
import { computed } from 'vue'
import AuAvatar from './AuAvatar.vue'
import AuSheet from './AuSheet.vue'
import { useLocale } from './locale'

/**
 * Indicador «está escribiendo»: `AuSheet` con tres puntos animados y, si das `names`,
 * el texto («Ana está escribiendo…», «Ana y 2 más están escribiendo…»).
 * `show-avatar` muestra el `AuAvatar` del primero; `hide-text` deja solo los puntos.
 *
 * @example
 * <AuChatTyping :names="['Ana']" />
 */
const props = withDefaults(defineProps<{ names?: string[]; avatar?: string; showAvatar?: boolean; hideText?: boolean }>(), { names: () => [] })
const { t } = useLocale()
const text = computed(() => {
  const n = props.names
  if (!n.length) return ''
  if (n.length === 1) return t('chat.typing', n[0]!)
  if (n.length === 2) return t('chat.typingTwo', n[0]!, n[1]!)
  return t('chat.typingMany', n[0]!, n.length - 1)
})
</script>

<template>
  <div role="status" :aria-label="text || undefined" style="display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: var(--au-text-xs); color: var(--au-text-secondary)">
    <AuAvatar v-if="showAvatar && names[0]" :name="names[0]" :src="avatar" :size="28" />
    <AuSheet border rounded="xl" color="neutral" class="au-chat-typing" aria-hidden="true"><i /><i /><i /></AuSheet>
    <span v-if="text && !hideText">{{ text }}</span>
  </div>
</template>

<style>
.au-chat-typing { display: inline-flex; align-items: center; gap: 3px; height: 28px; padding: 0 10px; }
.au-chat-typing i { width: 5px; height: 5px; border-radius: 50%; background: var(--au-text-secondary); animation: au-typing 1.2s infinite ease-in-out; }
.au-chat-typing i:nth-child(2) { animation-delay: 0.15s; }
.au-chat-typing i:nth-child(3) { animation-delay: 0.3s; }
@keyframes au-typing { 0%, 60%, 100% { opacity: 0.35; transform: none; } 30% { opacity: 1; transform: translateY(-2px); } }
@media (prefers-reduced-motion: reduce) { .au-chat-typing i { animation: none; } }
</style>
