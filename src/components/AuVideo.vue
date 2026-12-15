<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import AuIcon from './AuIcon.vue'
import AuSpinner from './AuSpinner.vue'
import { useColorValue, type AuColor } from './color'
import { useLocale } from './locale'
import { elevationShadow, roundedValue, useDimensions, type AuRounded, type DimensionProps } from './util'

/** Capítulo de la barra de progreso. */
export interface VideoChapter {
  /** Inicio: segundos o texto `'1:30'`. */
  start: number | string
  title?: string
}

/**
 * Reproductor de vídeo con controles propios (reproducir, barra de progreso, tiempo, volumen y
 * pantalla completa) o vídeo de fondo (`variant="background"`: sin controles, en bucle y sin sonido).
 *
 * Teclado (con el foco en el reproductor): espacio o K reproduce/pausa, ← → avanzan `seek-step`
 * segundos, ↑ ↓ el volumen, M silencia y F pantalla completa.
 *
 * ```vue
 * <AuVideo src="/demo.mp4" image="/portada.jpg" aspect-ratio="16/9"
 *   :chapters="[{ start: 0, title: 'Intro' }, { start: '1:20', title: 'Demo' }]" />
 * ```
 */
const props = withDefaults(
  defineProps<
    DimensionProps & {
      /** URL del vídeo. */
      src?: string
      /** Tipo MIME de `src` (`video/mp4`). */
      type?: string
      /** Fuente en vivo (MediaStream, MediaSource o Blob), p. ej. de WebRTC. */
      srcObject?: MediaProvider
      /** Imagen de portada hasta que empieza. */
      image?: string
      /** `player` (con controles) o `background` (de fondo, sin sonido y en bucle). */
      variant?: 'player' | 'background'
      autoplay?: boolean
      loop?: boolean
      /** Descarga el vídeo al montarse en lugar de esperar al primer clic. */
      eager?: boolean
      /** Proporción ancho/alto: `16/9`, `1.5`… */
      aspectRatio?: number | string
      /** Segundo (o `'1:30'`) desde el que empieza. */
      startAt?: number | string
      /** Marcas en la barra de progreso. */
      chapters?: VideoChapter[]
      /** Segundos que avanzan las flechas (Mayús ×10). */
      seekStep?: number
      /** Oculta la barra de controles. */
      hideControls?: boolean
      /** Oculta el botón grande de reproducir del centro. */
      hideOverlay?: boolean
      hideVolume?: boolean
      /** Sin pantalla completa. */
      noFullscreen?: boolean
      /** Oculta los controles tras estos ms sin mover el ratón (mientras reproduce). `0` = nunca. */
      controlsHideDelay?: number
      /** Color de la barra de progreso y del volumen. */
      color?: AuColor
      /** Fondo del contenedor. */
      bgColor?: AuColor
      rounded?: AuRounded
      elevation?: number | string
    }
  >(),
  {
    variant: 'player',
    seekStep: 10,
    controlsHideDelay: 2000,
    color: 'primary',
    chapters: () => [],
    rounded: undefined,
  },
)
/** Reproduciendo (`v-model:playing`). */
const playing = defineModel<boolean>('playing', { default: false })
/** Posición en % de 0 a 100 (`v-model:progress`). */
const progress = defineModel<number>('progress', { default: 0 })
/** Volumen de 0 a 100 (`v-model:volume`). */
const volume = defineModel<number>('volume', { default: 100 })
/** Silenciado (`v-model:muted`). */
const muted = defineModel<boolean>('muted', { default: false })
const emit = defineEmits<{
  loaded: [video: HTMLVideoElement]
  error: [error: MediaError | null]
  ended: []
}>()

interface PlayerState {
  playing: boolean
  progress: number
  duration: number
  currentTime: { elapsed: string; remaining: string; total: string }
  volume: number
  muted: boolean
  fullscreen: boolean
  play: () => void
  pause: () => void
  toggle: () => void
  seek: (target: { to: number | string } | { by: number }) => void
  toggleMuted: () => void
  toggleFullscreen: () => void
}
defineSlots<{
  /** Sustituye la barra de controles. */
  controls?: (state: PlayerState) => unknown
  /** Contenido encima del vídeo. */
  overlay?: (scope: { controlsVisible: boolean } & PlayerState) => unknown
  /** Al principio de la barra de controles. */
  prepend?: (state: PlayerState) => unknown
  /** Al final de la barra de controles. */
  append?: (state: PlayerState) => unknown
  /** `<source>` y `<track>` dentro del `<video>`. */
  sources?: () => unknown
  /** Indicador de carga. */
  loader?: () => unknown
  /** Lo que se muestra si el vídeo falla. */
  error?: (scope: { error: MediaError | null }) => unknown
}>()

const { t } = useLocale()
const toCss = useColorValue()
const dims = useDimensions(props)
const root = ref<HTMLElement | null>(null)
const video = ref<HTMLVideoElement | null>(null)
const duration = ref(0)
const current = ref(0)
const buffered = ref(0)
const loading = ref(false)
const started = ref(false)
const failed = ref<MediaError | null | false>(false)
const fullscreen = ref(false)
const controlsVisible = ref(true)
const isBackground = computed(() => props.variant === 'background')

function toSeconds(v: number | string | undefined) {
  if (v == null) return 0
  if (typeof v === 'number') return v
  return v.split(':').reduce((acc, part) => acc * 60 + Number(part || 0), 0)
}
function format(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`
}

/* ---------- Acciones ---------- */
function play() {
  started.value = true
  const v = video.value
  if (!v) return
  v.play().catch(() => (playing.value = false))
}
function pause() {
  video.value?.pause()
}
function toggle() {
  playing.value ? pause() : play()
}
function seek(target: { to: number | string } | { by: number }) {
  const v = video.value
  if (!v || !duration.value) return
  const next = 'to' in target ? toSeconds(target.to) : v.currentTime + target.by
  v.currentTime = Math.min(Math.max(0, next), duration.value)
}
function toggleMuted() {
  muted.value = !muted.value
  if (!muted.value && volume.value === 0) volume.value = 50
}
async function toggleFullscreen() {
  if (props.noFullscreen || !root.value) return
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
  else await root.value.requestFullscreen?.().catch(() => {})
}

/* ---------- Sincronía con el <video> ---------- */
watch(playing, (v) => {
  const el = video.value
  if (!el) return
  if (v && el.paused) play()
  else if (!v && !el.paused) el.pause()
})
watch(volume, (v) => video.value && (video.value.volume = Math.min(1, Math.max(0, v / 100))))
watch(muted, (v) => video.value && (video.value.muted = v))
watch(progress, (p) => {
  const el = video.value
  if (!el || !duration.value) return
  const target = (p / 100) * duration.value
  if (Math.abs(target - el.currentTime) > 0.5) el.currentTime = target
})
watch(
  () => props.srcObject,
  (obj) => video.value && (video.value.srcObject = obj ?? null),
)

function onLoadedMetadata() {
  const el = video.value
  if (!el) return
  duration.value = el.duration
  if (props.startAt != null) el.currentTime = toSeconds(props.startAt)
  emit('loaded', el)
}
function onTimeUpdate() {
  const el = video.value
  if (!el) return
  current.value = el.currentTime
  if (duration.value) progress.value = (el.currentTime / duration.value) * 100
}
function onProgress() {
  const el = video.value
  if (!el) return
  if (el.buffered.length && duration.value) buffered.value = (el.buffered.end(el.buffered.length - 1) / duration.value) * 100
}
function onError() {
  failed.value = video.value?.error ?? null
  loading.value = false
  emit('error', video.value?.error ?? null)
}

/* ---------- Controles que se esconden ---------- */
let hideTimer: ReturnType<typeof setTimeout> | undefined
function wake() {
  controlsVisible.value = true
  clearTimeout(hideTimer)
  if (playing.value && props.controlsHideDelay > 0) hideTimer = setTimeout(() => (controlsVisible.value = false), props.controlsHideDelay)
}
watch(playing, wake)

function onKeydown(e: KeyboardEvent) {
  if (isBackground.value || (e.target as HTMLElement).closest('input')) return
  const step = props.seekStep * (e.shiftKey ? 10 : 1)
  const actions: Record<string, () => void> = {
    ' ': toggle,
    k: toggle,
    ArrowLeft: () => seek({ by: -step }),
    ArrowRight: () => seek({ by: step }),
    ArrowUp: () => (volume.value = Math.min(100, volume.value + 5)),
    ArrowDown: () => (volume.value = Math.max(0, volume.value - 5)),
    m: toggleMuted,
    f: toggleFullscreen,
  }
  const fn = actions[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (fn) {
    e.preventDefault()
    fn()
    wake()
  }
}
function onFullscreenChange() {
  fullscreen.value = document.fullscreenElement === root.value
}
onMounted(() => {
  document.addEventListener('fullscreenchange', onFullscreenChange)
  const el = video.value
  if (!el) return
  el.volume = Math.min(1, Math.max(0, volume.value / 100))
  el.muted = muted.value || isBackground.value
  if (props.srcObject) el.srcObject = props.srcObject
  if (props.autoplay || isBackground.value || playing.value) play()
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  clearTimeout(hideTimer)
})

const state = computed<PlayerState>(() => ({
  playing: playing.value,
  progress: progress.value,
  duration: duration.value,
  currentTime: { elapsed: format(current.value), remaining: `-${format(duration.value - current.value)}`, total: format(duration.value) },
  volume: volume.value,
  muted: muted.value,
  fullscreen: fullscreen.value,
  play,
  pause,
  toggle,
  seek,
  toggleMuted,
  toggleFullscreen,
}))
const chapterMarks = computed(() =>
  duration.value ? props.chapters.map((c) => ({ ...c, at: (toSeconds(c.start) / duration.value) * 100 })).filter((c) => c.at > 0 && c.at < 100) : [],
)
const currentChapter = computed(() => [...props.chapters].reverse().find((c) => toSeconds(c.start) <= current.value)?.title)
const style = computed<CSSProperties>(() => ({
  ...dims.value,
  aspectRatio: props.aspectRatio != null ? String(props.aspectRatio) : undefined,
  borderRadius: roundedValue(props.rounded),
  boxShadow: elevationShadow(props.elevation),
  background: props.bgColor ? toCss(props.bgColor) : undefined,
  '--_c': toCss(props.color),
}))
const showControls = computed(() => !isBackground.value && !props.hideControls)
</script>

<template>
  <div
    ref="root"
    class="au-video"
    :class="{
      'au-video--background': isBackground,
      'au-video--idle': !controlsVisible && playing,
      'au-video--fullscreen': fullscreen,
    }"
    :style="style"
    :tabindex="isBackground ? undefined : 0"
    @keydown="onKeydown"
    @mousemove="wake"
    @mouseleave="playing && props.controlsHideDelay > 0 && (controlsVisible = false)"
  >
    <video
      ref="video"
      class="au-video__media"
      :src="srcObject ? undefined : src"
      :poster="image"
      :loop="loop || isBackground"
      :preload="eager || autoplay || isBackground ? 'auto' : 'metadata'"
      playsinline
      :aria-hidden="isBackground || undefined"
      @play="playing = true"
      @pause="playing = false"
      @ended="(playing = false), emit('ended')"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
      @progress="onProgress"
      @waiting="loading = true"
      @playing="(loading = false), (failed = false)"
      @canplay="loading = false"
      @volumechange="video && ((muted = video.muted), (volume = Math.round(video.volume * 100)))"
      @error="onError"
      @click="!isBackground && toggle()"
    >
      <source v-if="src && type" :src="src" :type="type" />
      <slot name="sources" />
    </video>

    <div v-if="$slots.overlay || isBackground" class="au-video__overlay">
      <slot name="overlay" :controls-visible="controlsVisible" v-bind="state" />
    </div>

    <div v-if="loading && !failed" class="au-video__center"><slot name="loader"><AuSpinner :size="28" :label="t('loading')" /></slot></div>

    <div v-else-if="failed !== false" class="au-video__center au-video__error" role="alert">
      <slot name="error" :error="failed || null"><AuIcon name="warning" :size="20" /> {{ t('video.error') }}</slot>
    </div>

    <button
      v-else-if="!isBackground && !hideOverlay && !playing"
      type="button"
      class="au-video__big-play"
      :aria-label="t('video.play')"
      @click="play"
    >
      <AuIcon name="play" :size="22" />
    </button>

    <div v-if="showControls" class="au-video__controls" :class="{ 'au-video__controls--hidden': !controlsVisible && playing }" @click.stop>
      <slot name="controls" v-bind="state">
        <div class="au-video__progress" :style="{ '--_p': `${progress}%`, '--_b': `${buffered}%` }">
          <span v-for="(c, i) in chapterMarks" :key="i" class="au-video__chapter" :style="{ left: `${c.at}%` }" :title="c.title" />
          <input
            class="au-video__range"
            type="range"
            min="0"
            max="100"
            step="0.1"
            :value="progress"
            :aria-label="t('video.seek')"
            :aria-valuetext="`${state.currentTime.elapsed} / ${state.currentTime.total}`"
            :disabled="!duration"
            @input="seek({ to: (Number(($event.target as HTMLInputElement).value) / 100) * duration })"
          />
        </div>
        <div class="au-video__bar">
          <slot name="prepend" v-bind="state" />
          <button type="button" class="au-video__btn" :aria-label="playing ? t('video.pause') : t('video.play')" @click="toggle">
            <AuIcon :name="playing ? 'pause' : 'play'" />
          </button>
          <template v-if="!hideVolume">
            <button type="button" class="au-video__btn" :aria-label="muted || volume === 0 ? t('video.unmute') : t('video.mute')" @click="toggleMuted">
              <AuIcon :name="muted || volume === 0 ? 'volume-off' : 'volume'" />
            </button>
            <input
              class="au-video__volume"
              type="range"
              min="0"
              max="100"
              :value="muted ? 0 : volume"
              :aria-label="t('video.volume')"
              :style="{ '--_v': `${muted ? 0 : volume}%` }"
              @input="(volume = Number(($event.target as HTMLInputElement).value)), (muted = false)"
            />
          </template>
          <span class="au-video__time">{{ state.currentTime.elapsed }} / {{ state.currentTime.total }}</span>
          <span v-if="currentChapter" class="au-video__chapter-title">· {{ currentChapter }}</span>
          <span class="au-video__spacer" />
          <slot name="append" v-bind="state" />
          <button
            v-if="!noFullscreen"
            type="button"
            class="au-video__btn"
            :aria-label="fullscreen ? t('video.exitFullscreen') : t('video.fullscreen')"
            @click="toggleFullscreen"
          >
            <AuIcon :name="fullscreen ? 'minimize' : 'maximize'" />
          </button>
        </div>
      </slot>
    </div>
  </div>
</template>

<style>
.au-video {
  --_c: var(--au-accent);
  position: relative; display: block; overflow: hidden; width: 100%;
  border-radius: var(--au-radius-lg); background: #000; color: #fff; outline: none;
}
.au-video:focus-visible { box-shadow: 0 0 0 2px var(--au-focus); }
.au-video__media { display: block; width: 100%; height: 100%; object-fit: contain; background: inherit; }
.au-video--background .au-video__media { object-fit: cover; }
.au-video--idle { cursor: none; }
.au-video__overlay { position: absolute; inset: 0; pointer-events: none; }
.au-video__overlay > * { pointer-events: auto; }
.au-video__center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; pointer-events: none; }
.au-video__error { background: rgb(0 0 0 / 0.6); font-size: var(--au-text-sm); }
.au-video__big-play {
  position: absolute; left: 50%; top: 50%; translate: -50% -50%;
  display: grid; place-items: center; width: 56px; height: 56px; padding: 0 0 0 3px;
  border: 0; border-radius: 50%; background: rgb(0 0 0 / 0.55); color: #fff; cursor: pointer;
  transition: background var(--au-duration-fast) var(--au-ease), scale var(--au-duration-fast) var(--au-ease);
}
.au-video__big-play:hover { background: var(--_c); scale: 1.06; }
.au-video__big-play:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

.au-video__controls {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 18px 10px 6px;
  background: linear-gradient(to top, rgb(0 0 0 / 0.7), transparent);
  transition: opacity var(--au-duration) var(--au-ease);
}
.au-video__controls--hidden { opacity: 0; pointer-events: none; }
.au-video__bar { display: flex; align-items: center; gap: 4px; min-height: 32px; font-size: var(--au-text-sm); }
.au-video__btn { display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: #fff; cursor: pointer; }
.au-video__btn:hover { background: rgb(255 255 255 / 0.15); }
.au-video__btn:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }
.au-video__time { margin-left: 6px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.au-video__chapter-title { color: rgb(255 255 255 / 0.8); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-video__spacer { flex: 1; }

.au-video__progress { position: relative; height: 14px; display: flex; align-items: center; }
.au-video__progress::before { content: ''; position: absolute; left: 0; right: 0; height: 4px; border-radius: 2px;
  background: linear-gradient(to right, var(--_c) var(--_p), rgb(255 255 255 / 0.45) var(--_p), rgb(255 255 255 / 0.45) var(--_b), rgb(255 255 255 / 0.2) var(--_b)); }
.au-video__chapter { position: absolute; top: 5px; width: 2px; height: 4px; background: rgb(0 0 0 / 0.6); z-index: 1; pointer-events: none; }
.au-video__range, .au-video__volume { position: relative; z-index: 2; appearance: none; -webkit-appearance: none; margin: 0; background: transparent; cursor: pointer; }
.au-video__range { width: 100%; height: 14px; }
.au-video__volume { width: 64px; height: 14px; }
.au-video__volume::before { content: ''; position: absolute; left: 0; right: 0; top: 5px; height: 4px; border-radius: 2px; background: linear-gradient(to right, #fff var(--_v), rgb(255 255 255 / 0.3) var(--_v)); }
.au-video__range::-webkit-slider-thumb, .au-video__volume::-webkit-slider-thumb { -webkit-appearance: none; position: relative; width: 12px; height: 12px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.2); }
.au-video__range::-moz-range-thumb, .au-video__volume::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: #fff; }
.au-video__range::-webkit-slider-runnable-track, .au-video__volume::-webkit-slider-runnable-track { background: transparent; }
.au-video__range:focus-visible, .au-video__volume:focus-visible { outline: 2px solid #fff; outline-offset: 2px; border-radius: 2px; }
@media (prefers-reduced-motion: reduce) { .au-video__controls, .au-video__big-play { transition: none; } }
</style>
