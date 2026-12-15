<script setup lang="ts">
import { computed } from 'vue'
import AuSheet from './AuSheet.vue'
import AuListItem from './AuListItem.vue'
import AuImg from './AuImg.vue'
import AuProgress from './AuProgress.vue'
import AuIconBtn from './AuIconBtn.vue'
import type { IconName } from './icons'
import { useLocale } from './locale'

/**
 * Archivo adjunto. Imagen (`src` + tipo `image/*`): `AuImg` con vista previa.
 * Otros: `AuSheet` con borde y un `AuListItem` (icono según el tipo, nombre, extensión y tamaño).
 * `progress` (0–100) añade un `AuProgress` de subida; `error` lo marca; `href` lo convierte
 * en enlace de descarga; `removable` añade un `AuIconBtn` X (emite `remove`).
 *
 * @example
 * <AuChatAttachment name="informe.pdf" :size="248000" type="application/pdf" href="/informe.pdf" />
 * <AuChatAttachment name="captura.png" type="image/png" src="/captura.png" />
 */
const props = withDefaults(
  defineProps<{
    name: string
    /** Bytes (se formatea) o texto ya formateado. */
    size?: number | string
    /** Tipo MIME o extensión. */
    type?: string
    src?: string
    href?: string
    progress?: number
    error?: boolean
    removable?: boolean
    icon?: IconName
    /** Ancho máximo (px). */
    maxWidth?: number | string
    /** Ancho de la vista previa de imagen (px). */
    previewWidth?: number
    /** Alto máximo de la vista previa de imagen (px). */
    previewHeight?: number
  }>(),
  { maxWidth: 320, previewWidth: 240, previewHeight: 180 },
)
const emit = defineEmits<{ remove: []; click: [e: MouseEvent | KeyboardEvent] }>()
const { t, n } = useLocale()

const kind = computed(() => {
  const ty = (props.type ?? props.name.split('.').pop() ?? '').toLowerCase()
  if (ty.startsWith('image/') || /^(png|jpe?g|gif|webp|svg|avif)$/.test(ty)) return 'image'
  if (ty.startsWith('video/') || /^(mp4|webm|mov)$/.test(ty)) return 'video'
  if (/pdf|doc|txt|md|rtf|odt/.test(ty)) return 'doc'
  if (/zip|rar|7z|tar|gz/.test(ty)) return 'archive'
  if (/json|js|ts|html|css|xml|csv|sql/.test(ty)) return 'code'
  return 'file'
})
const iconName = computed<IconName>(() =>
  props.error ? 'warning' : props.icon ?? ({ image: 'image', video: 'video', doc: 'file-text', archive: 'box', code: 'terminal', file: 'file' } as const)[kind.value],
)
const sizeText = computed(() => {
  const s = props.size
  if (s == null || s === '') return ''
  if (typeof s === 'string') return s
  const units = ['B', 'KB', 'MB', 'GB']
  let v = s
  let i = 0
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++ }
  return `${n(Number(v.toFixed(v < 10 && i > 0 ? 1 : 0)))} ${units[i]}`
})
const uploading = computed(() => props.progress != null && props.progress < 100)
const ext = computed(() => (props.name.includes('.') ? props.name.split('.').pop()!.toUpperCase() : ''))
const meta = computed(() =>
  props.error ? t('chat.error') : uploading.value ? [`${Math.round(props.progress!)}%`, sizeText.value].filter(Boolean).join(' · ') : [ext.value, sizeText.value].filter(Boolean).join(' · '),
)
const isImage = computed(() => kind.value === 'image' && !!props.src)
</script>

<template>
  <AuSheet
    :border="isImage ? false : error ? 'var(--au-error)' : true"
    rounded="lg"
    :max-width="maxWidth"
    :color="isImage ? undefined : 'neutral'"
    position="relative"
    style="display: inline-flex; flex-direction: column; overflow: hidden; vertical-align: top"
  >
    <component :is="href ? 'a' : 'div'" v-if="isImage" :href="href" :download="href ? name : undefined" @click="emit('click', $event)">
      <AuImg :src="src" :alt="name" rounded="lg" :width="previewWidth" :max-height="previewHeight" cover />
    </component>
    <AuListItem
      v-else
      :title="name"
      :subtitle="meta"
      :prepend-icon="iconName"
      :base-color="error ? 'error' : undefined"
      :href="href"
      :download="href ? name : undefined"
      lines="two"
      style="min-width: 200px"
      @click="emit('click', $event)"
    >
      <template v-if="(href && !uploading) || removable" #append>
        <AuIconBtn v-if="removable" icon="close" size="xs" :aria-label="`${t('chat.remove')} ${name}`" @click.stop.prevent="emit('remove')" />
        <AuIconBtn v-else icon="download" size="xs" tabindex="-1" aria-hidden="true" />
      </template>
    </AuListItem>
    <AuProgress v-if="uploading" :model-value="progress" size="sm" />
  </AuSheet>
</template>
