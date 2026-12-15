<script setup lang="ts">
import { computed } from 'vue'
import AuAvatar from './AuAvatar.vue'
import AuSheet from './AuSheet.vue'
import AuIcon from './AuIcon.vue'
import AuButton from './AuButton.vue'
import type { AuColor } from './color'
import { useLocale } from './locale'

export type ChatMessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error'

/**
 * Un mensaje: `AuAvatar` + burbuja `AuSheet`. Solo pinta: el texto, quién lo envía y su estado llegan por props.
 *
 * - `own`: mensaje propio (a la derecha, burbuja de color `color`, primary por defecto).
 * - `grouped`: sigue a otro del mismo autor (sin avatar ni nombre, más pegado).
 * - `status`: sending, sent, delivered, read o error (con «Reintentar», que emite `retry`).
 * - `variant`: bubble (por defecto) o plain (filas tipo Slack, sin burbuja).
 * - `time` (texto ya formateado), `edited`, `name`, `avatar`, `hide-avatar`, `hide-name`.
 *
 * Slots: `default` (contenido en lugar de `text`), `avatar`, `header`, `reply` (cita encima),
 * `attachments`, `reactions` (debajo de la burbuja), `footer` y `actions` (aparecen al pasar el ratón).
 *
 * @example
 * <AuChatMessage name="Ana" text="¿Revisas el PR?" time="10:42" />
 * <AuChatMessage own text="Ahora mismo" time="10:43" status="read" />
 */
const props = withDefaults(
  defineProps<{
    text?: string
    name?: string
    avatar?: string
    time?: string
    own?: boolean
    grouped?: boolean
    status?: ChatMessageStatus
    edited?: boolean
    color?: AuColor
    variant?: 'bubble' | 'plain'
    hideAvatar?: boolean
    hideName?: boolean
  }>(),
  { variant: 'bubble' },
)
const emit = defineEmits<{ retry: []; 'click:avatar': [e: MouseEvent] }>()
const { t } = useLocale()
const bubble = computed(() => props.variant === 'bubble')
const sheetColor = computed(() => (!bubble.value ? undefined : props.own ? props.color ?? 'primary' : props.color ?? 'neutral'))
const showAvatar = computed(() => !props.hideAvatar && !(props.own && bubble.value))
const showName = computed(() => !props.grouped && !!props.name && !props.hideName && !(props.own && bubble.value))
const statusIcon = computed(() =>
  ({ read: 'check-double', delivered: 'check-double', sent: 'check', error: 'warning', sending: 'clock' } as const)[props.status ?? 'sent'],
)
const radius = computed(() => {
  if (!bubble.value) return undefined
  const big = '14px'
  const small = '4px'
  return props.own
    ? `${big} ${props.grouped ? small : big} ${small} ${big}`
    : `${props.grouped ? small : big} ${big} ${big} ${small}`
})
</script>

<template>
  <div class="au-chat-msg" :class="[`au-chat-msg--${variant}`, { 'au-chat-msg--own': own, 'au-chat-msg--grouped': grouped }]">
    <div v-if="showAvatar" class="au-chat-msg__avatar">
      <slot v-if="!grouped" name="avatar">
        <AuAvatar v-if="name" :name="name" :src="avatar" :size="bubble ? 28 : 32" @click="emit('click:avatar', $event)" />
      </slot>
    </div>
    <div class="au-chat-msg__main">
      <div v-if="showName || $slots.header || (!bubble && time && !grouped)" class="au-chat-msg__header">
        <slot name="header">
          <strong v-if="showName">{{ name }}</strong>
          <span v-if="!bubble && time">{{ time }}</span>
        </slot>
      </div>
      <div class="au-chat-msg__row">
        <AuSheet
          :color="sheetColor"
          :border="bubble && !own && (!color || color === 'neutral')"
          :style="{ borderRadius: radius, opacity: status === 'error' ? 0.7 : undefined }"
          class="au-chat-msg__bubble"
        >
          <div v-if="$slots.reply" style="margin: 2px 0 6px"><slot name="reply" /></div>
          <div v-if="text || $slots.default" class="au-chat-msg__text"><slot>{{ text }}</slot></div>
          <div v-if="$slots.attachments" style="display: flex; flex-direction: column; gap: 6px; margin: 4px 0 2px"><slot name="attachments" /></div>
          <span v-if="(bubble && (time || (own && status))) || edited" class="au-chat-msg__meta">
            <span v-if="edited">{{ t('chat.edited') }}</span>
            <span v-if="bubble && time">{{ time }}</span>
            <AuIcon v-if="bubble && own && status" :name="statusIcon" :size="13" role="img" :aria-label="t(`chat.${status}`)" />
          </span>
        </AuSheet>
        <div v-if="$slots.actions" class="au-chat-msg__actions"><slot name="actions" /></div>
      </div>
      <div v-if="$slots.reactions" style="margin-top: 4px"><slot name="reactions" /></div>
      <div v-if="status === 'error' || $slots.footer" class="au-chat-msg__footer">
        <slot name="footer">
          <AuIcon name="warning" :size="12" /> {{ t('chat.error') }}
          <AuButton size="sm" variant="text" color="primary" @click="emit('retry')">{{ t('chat.retry') }}</AuButton>
        </slot>
      </div>
    </div>
  </div>
</template>

<style>
.au-chat-msg { display: flex; align-items: flex-end; gap: 8px; max-width: 100%; margin-top: 10px; }
.au-chat-msg--grouped { margin-top: 2px; }
.au-chat-msg__avatar { flex: none; width: 28px; display: flex; }
.au-chat-msg__main { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; max-width: min(75%, 560px); }
.au-chat-msg__header { display: flex; align-items: baseline; gap: 8px; margin: 0 0 2px 10px; font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.au-chat-msg__row { position: relative; display: flex; align-items: center; gap: 4px; max-width: 100%; }
.au-chat-msg__bubble { padding: 6px 10px; }
.au-chat-msg__text { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.45; }
.au-chat-msg__meta { float: right; display: inline-flex; align-items: center; gap: 4px; margin: 6px 0 -2px 10px; font-size: 11px; line-height: 1; opacity: 0.7; white-space: nowrap; }
.au-chat-msg__footer { display: flex; align-items: center; gap: 4px; margin-top: 2px; font-size: var(--au-text-xs); color: var(--au-error); }
.au-chat-msg__actions { display: flex; gap: 2px; opacity: 0; transition: opacity var(--au-duration) var(--au-ease); }
.au-chat-msg:hover .au-chat-msg__actions, .au-chat-msg:focus-within .au-chat-msg__actions { opacity: 1; }

.au-chat-msg--own { flex-direction: row-reverse; }
.au-chat-msg--own .au-chat-msg__main { align-items: flex-end; }
.au-chat-msg--own .au-chat-msg__row { flex-direction: row-reverse; }

/* plano: filas sin burbuja */
.au-chat-msg--plain, .au-chat-msg--plain.au-chat-msg--own { flex-direction: row; align-items: flex-start; margin: 12px -8px 0; padding: 2px 8px; border-radius: var(--au-radius-md); }
.au-chat-msg--plain:hover { background: var(--au-bg-hover); }
.au-chat-msg--plain.au-chat-msg--grouped { margin-top: 0; }
.au-chat-msg--plain .au-chat-msg__avatar { width: 32px; }
.au-chat-msg--plain .au-chat-msg__main, .au-chat-msg--plain.au-chat-msg--own .au-chat-msg__main { flex: 1; max-width: none; align-items: flex-start; }
.au-chat-msg--plain .au-chat-msg__header { margin: 0; font-size: var(--au-text-md); }
.au-chat-msg--plain .au-chat-msg__header strong { color: var(--au-text); }
.au-chat-msg--plain .au-chat-msg__row, .au-chat-msg--plain.au-chat-msg--own .au-chat-msg__row { width: 100%; flex-direction: row; }
.au-chat-msg--plain .au-chat-msg__bubble { flex: 1; padding: 0; background: none; }
.au-chat-msg--plain .au-chat-msg__meta { float: none; margin: 0 0 0 4px; }
.au-chat-msg--plain .au-chat-msg__actions { position: absolute; top: -18px; right: 0; padding: 2px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-md); background: var(--au-bg-elevated); }
</style>
