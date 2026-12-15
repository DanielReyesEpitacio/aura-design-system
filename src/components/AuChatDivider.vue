<script setup lang="ts">
import AuDivider from './AuDivider.vue'
import type { AuColor } from './color'
import { useLocale } from './locale'

/**
 * Separador dentro de un chat, sobre `AuDivider`.
 *
 * - `date` (por defecto): texto centrado entre líneas («Hoy», «12 de marzo»).
 * - `new`: línea de color (`color`, error por defecto) con «Mensajes nuevos» o tu texto.
 * - `notice`: aviso del sistema sin líneas («Ana se unió al canal»).
 *
 * @example
 * <AuChatDivider text="Hoy" />
 * <AuChatDivider variant="new" />
 * <AuChatDivider variant="notice" text="Luis cambió el nombre del grupo" />
 */
const props = withDefaults(defineProps<{ text?: string; variant?: 'date' | 'new' | 'notice'; color?: AuColor }>(), { variant: 'date' })
const { t } = useLocale()
const label = () => props.text ?? (props.variant === 'new' ? t('chat.newMessages') : '')
</script>

<template>
  <div v-if="variant === 'notice'" role="status" style="margin: 12px 0 4px; text-align: center; font-size: var(--au-text-xs); color: var(--au-text-secondary)">
    <slot>{{ label() }}</slot>
  </div>
  <AuDivider v-else :label="label()" :color="color ?? (variant === 'new' ? 'error' : undefined)" style="margin: 14px 0 6px; font-size: var(--au-text-xs)">
    <slot v-if="$slots.default" />
  </AuDivider>
</template>
