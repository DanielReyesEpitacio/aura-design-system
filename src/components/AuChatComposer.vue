<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AuSheet from './AuSheet.vue'
import AuTextarea from './AuTextarea.vue'
import AuIconBtn from './AuIconBtn.vue'
import { useLocale } from './locale'

/**
 * Caja para escribir un mensaje: `AuTextarea` con `auto-grow` (crece hasta `max-rows`) entre
 * `AuIconBtn` de adjuntar, emoji y enviar. No envía nada: emite `submit` con el texto
 * (Intro, o el botón) y tú decides qué hacer y cuándo vaciar el `v-model`.
 * Mayús+Intro hace salto de línea.
 *
 * - Eventos: `submit(texto)`, `attach`, `emoji`.
 * - `hide-attach`, `hide-emoji`, `submit-on-enter` (por defecto), `disabled`, `loading`, `allow-empty`.
 * - Slots: `top` (cita o adjuntos pendientes), `prepend`, `append` (antes de enviar), `send`.
 * - Expone `focus()`.
 *
 * @example
 * <AuChatComposer v-model="texto" @submit="(t) => { enviar(t); texto = '' }" />
 */
const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    loading?: boolean
    maxRows?: number
    submitOnEnter?: boolean
    hideAttach?: boolean
    hideEmoji?: boolean
    /** Permite enviar vacío (por ejemplo, con adjuntos pendientes). */
    allowEmpty?: boolean
    autofocus?: boolean
    /** Sin borde superior ni fondo de panel (para usarlo fuera de AuChat). */
    flat?: boolean
  }>(),
  { maxRows: 6, submitOnEnter: true },
)
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ submit: [text: string]; attach: [e: MouseEvent]; emoji: [e: MouseEvent] }>()
const { t } = useLocale()
const area = ref<InstanceType<typeof AuTextarea> | null>(null)

const canSend = () => !props.disabled && !props.loading && (props.allowEmpty || model.value.trim().length > 0)
function submit() {
  if (canSend()) emit('submit', model.value)
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && props.submitOnEnter && (e.target as HTMLElement).tagName === 'TEXTAREA') {
    e.preventDefault()
    submit()
  }
}
onMounted(() => props.autofocus && area.value?.focus())
defineExpose({ focus: () => area.value?.focus() })
</script>

<template>
  <AuSheet
    :color="flat ? undefined : 'neutral'"
    rounded="0"
    :style="{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 10px', borderTop: flat ? undefined : '1px solid var(--au-border-strong)' }"
  >
    <div v-if="$slots.top" style="display: flex; flex-wrap: wrap; gap: 8px"><slot name="top" /></div>
    <div style="display: flex; align-items: flex-end; gap: 4px">
      <slot name="prepend">
        <AuIconBtn v-if="!hideAttach" icon="paperclip" :disabled="disabled" :aria-label="t('chat.attach')" @click="emit('attach', $event)" />
      </slot>
      <AuTextarea
        ref="area"
        v-model="model"
        :rows="1"
        auto-grow
        :max-rows="maxRows"
        :resize="false"
        hide-details
        :placeholder="placeholder ?? t('chat.placeholder')"
        :aria-label="placeholder ?? t('chat.placeholder')"
        :disabled="disabled"
        style="flex: 1; min-width: 0"
        @keydown="onKeydown"
      />
      <slot name="append">
        <AuIconBtn v-if="!hideEmoji" icon="smile" :disabled="disabled" :aria-label="t('chat.emoji')" @click="emit('emoji', $event)" />
      </slot>
      <slot name="send" :submit="submit" :can-send="canSend()">
        <AuIconBtn icon="send" variant="flat" color="primary" :loading="loading" :disabled="!canSend()" :aria-label="t('chat.send')" @click="submit" />
      </slot>
    </div>
  </AuSheet>
</template>
