<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import AuAvatar from './AuAvatar.vue'
import AuKbd from './AuKbd.vue'
import { useLocale } from './locale'
import { toUnit } from './util'
import type { IconName } from './icons'

/** Acción de la paleta. */
export interface CommandItem {
  type?: 'item'
  title: string
  subtitle?: string
  /** Valor que se emite con `click:item`. */
  value?: unknown
  prependIcon?: IconName
  appendIcon?: IconName
  prependAvatar?: string
  appendAvatar?: string
  /** Atajo que se muestra a la derecha (`'ctrl+s'`). Solo informativo. */
  hotkey?: string
  /** Se ejecuta al elegirla. */
  onClick?: (event: MouseEvent | KeyboardEvent, value: unknown) => void
  /** Ruta de vue-router a la que navega. */
  to?: string | Record<string, unknown>
  /** URL a la que navega. */
  href?: string
  disabled?: boolean
  /** Palabras extra para la búsqueda (no se muestran). */
  keywords?: string[]
}
export type CommandPaletteItem = CommandItem | { type: 'subheader'; title: string; inset?: boolean } | { type: 'divider'; inset?: boolean }

/**
 * Paleta de comandos: un buscador que abre un atajo de teclado (`hotkey="ctrl+k"`) para saltar
 * a páginas o ejecutar acciones. Se maneja con el teclado: flechas, Inicio/Fin, Intro y Esc.
 *
 * ```vue
 * <AuCommandPalette v-model="open" hotkey="ctrl+k" :items="[
 *   { type: 'subheader', title: 'Navegar' },
 *   { title: 'Panel', prependIcon: 'home', to: '/' },
 *   { type: 'divider' },
 *   { title: 'Nuevo proyecto', prependIcon: 'plus', hotkey: 'ctrl+n', onClick: crear },
 * ]" />
 * ```
 */
const props = withDefaults(
  defineProps<{
    items?: CommandPaletteItem[]
    /** Atajo global que abre y cierra la paleta: `'ctrl+k'`, `'meta+k'` (⌘ en Mac, Ctrl en el resto), `'ctrl+shift+p'`. */
    hotkey?: string
    placeholder?: string
    noDataText?: string
    /** Campos en los que busca. */
    filterKeys?: string[]
    /** No filtra (filtras tú con `v-model:search`). */
    noFilter?: boolean
    /** Filtro propio: devuelve `true` si el elemento coincide. */
    customFilter?: (item: CommandItem, query: string) => boolean
    /** Ignora tildes al buscar (`canción` = `cancion`). Por defecto sí. */
    ignoreAccents?: boolean
    /** Se cierra al elegir una acción. */
    closeOnSelect?: boolean
    /** No se cierra al pulsar fuera ni con Esc. */
    persistent?: boolean
    /** Fondo oscuro detrás. `false` lo quita; un color CSS lo cambia. */
    scrim?: boolean | string
    /** Ancho máximo en px o medida CSS. */
    maxWidth?: number | string
    /** Alto máximo de la lista. */
    maxHeight?: number | string
    /** Distancia desde arriba de la ventana. */
    offsetTop?: number | string
    density?: 'default' | 'comfortable' | 'compact'
    /** Icono del buscador. */
    inputIcon?: IconName
    /** Oculta la barra de ayuda del teclado al pie. */
    hideFooter?: boolean
  }>(),
  {
    items: () => [],
    filterKeys: () => ['title', 'subtitle', 'keywords'],
    ignoreAccents: true,
    closeOnSelect: true,
    scrim: true,
    maxWidth: 560,
    maxHeight: 360,
    offsetTop: '15vh',
    density: 'default',
    inputIcon: 'search',
  },
)
const open = defineModel<boolean>({ default: false })
const search = defineModel<string>('search', { default: '' })
const emit = defineEmits<{
  'click:item': [item: CommandItem, event: MouseEvent | KeyboardEvent]
  /** Antes de cerrarse al elegir. Llama a `preventDefault()` para dejarla abierta. */
  'before-select': [payload: { item: CommandItem; event: MouseEvent | KeyboardEvent; preventDefault: () => void }]
}>()
defineSlots<{
  activator?: (scope: { isActive: boolean; props: Record<string, unknown> }) => unknown
  /** Encima del buscador. */
  prepend?: () => unknown
  /** Debajo de la lista (sustituye a la ayuda del teclado). */
  append?: () => unknown
  'no-data'?: () => unknown
  /** Dibuja cada acción. Enlaza `props` al elemento para mantener el teclado y la accesibilidad. */
  item?: (scope: { item: CommandItem; index: number; active: boolean; props: Record<string, unknown> }) => unknown
  'item.prepend'?: (scope: { item: CommandItem; index: number }) => unknown
  'item.title'?: (scope: { item: CommandItem; index: number }) => unknown
  'item.append'?: (scope: { item: CommandItem; index: number }) => unknown
  'list.subheader'?: (scope: { props: { title: string } }) => unknown
}>()

const { t } = useLocale()
const id = useId()
const input = ref<HTMLInputElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
const activeIndex = ref(0)
let returnFocus: HTMLElement | null = null

const fold = (s: string) => (props.ignoreAccents ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s).toLowerCase()

/** Lista visible: sin cabeceras ni divisores huérfanos tras filtrar. */
const visible = computed<CommandPaletteItem[]>(() => {
  const q = fold(search.value.trim())
  if (!q || props.noFilter) return props.items
  const match = (item: CommandItem) =>
    props.customFilter
      ? props.customFilter(item, search.value)
      : props.filterKeys.some((k) => {
          const v = (item as unknown as Record<string, unknown>)[k]
          return Array.isArray(v) ? v.some((x) => fold(String(x)).includes(q)) : v != null && fold(String(v)).includes(q)
        })
  const out: CommandPaletteItem[] = []
  let pendingHeader: CommandPaletteItem | null = null
  for (const item of props.items) {
    if (item.type === 'subheader') pendingHeader = item
    else if (item.type === 'divider') continue
    else if (match(item)) {
      if (pendingHeader) out.push(pendingHeader)
      pendingHeader = null
      out.push(item)
    }
  }
  return out
})
/** Solo las acciones (lo que se puede elegir), con su posición en `visible`. */
const actions = computed(() =>
  visible.value.flatMap((item, pos) => (item.type === 'subheader' || item.type === 'divider' || (item as CommandItem).disabled ? [] : [{ item: item as CommandItem, pos }])),
)
const optionId = (i: number) => `${id}-opt-${i}`
const activeId = computed(() => (actions.value.length ? optionId(activeIndex.value) : undefined))
const indexByPos = computed(() => new Map(actions.value.map((a, i) => [a.pos, i])))

watch(search, () => (activeIndex.value = 0))
// Bloquea el scroll de la página mientras está abierta.
let prevOverflow = ''
function lockScroll(lock: boolean) {
  const el = document.documentElement
  if (lock) {
    prevOverflow = el.style.overflow
    el.style.overflow = 'hidden'
  } else el.style.overflow = prevOverflow
}
watch(open, async (v) => {
  lockScroll(v)
  if (v) {
    returnFocus = document.activeElement as HTMLElement | null
    activeIndex.value = 0
    await nextTick()
    input.value?.focus()
  } else {
    search.value = ''
    returnFocus?.focus?.()
  }
})

function scrollActiveIntoView() {
  nextTick(() => listEl.value?.querySelector(`#${CSS.escape(optionId(activeIndex.value))}`)?.scrollIntoView({ block: 'nearest' }))
}
function moveActive(delta: number) {
  const n = actions.value.length
  if (!n) return
  activeIndex.value = (activeIndex.value + delta + n) % n
  scrollActiveIntoView()
}

const router = getCurrentInstance()?.appContext.config.globalProperties.$router as { push: (to: unknown) => unknown } | undefined
function choose(item: CommandItem, event: MouseEvent | KeyboardEvent) {
  if (item.disabled) return
  let prevented = false
  emit('before-select', { item, event, preventDefault: () => (prevented = true) })
  emit('click:item', item, event)
  item.onClick?.(event, item.value)
  if (item.to) {
    if (router) router.push(item.to)
    else if (typeof item.to === 'string') window.location.assign(item.to)
  } else if (item.href) {
    window.location.assign(item.href)
  }
  if (props.closeOnSelect && !prevented) open.value = false
}

function onKeydown(e: KeyboardEvent) {
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      moveActive(1)
      break
    case 'ArrowUp':
      e.preventDefault()
      moveActive(-1)
      break
    case 'Home':
      if (e.ctrlKey || !search.value) {
        e.preventDefault()
        activeIndex.value = 0
        scrollActiveIntoView()
      }
      break
    case 'End':
      if (e.ctrlKey || !search.value) {
        e.preventDefault()
        activeIndex.value = Math.max(0, actions.value.length - 1)
        scrollActiveIntoView()
      }
      break
    case 'Enter': {
      const a = actions.value[activeIndex.value]
      if (a) {
        e.preventDefault()
        choose(a.item, e)
      }
      break
    }
    case 'Escape':
      e.preventDefault()
      if (!props.persistent) open.value = false
      break
    case 'Tab':
      // El foco se queda en el buscador mientras la paleta está abierta.
      e.preventDefault()
      break
  }
}

/* ---------- Atajo global ---------- */
const isMac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
function matchesHotkey(e: KeyboardEvent, combo: string) {
  const parts = combo.toLowerCase().split('+').map((p) => p.trim())
  const key = parts.pop()
  const want = {
    ctrl: parts.includes('ctrl') || (!isMac && (parts.includes('meta') || parts.includes('cmd'))),
    meta: isMac && (parts.includes('meta') || parts.includes('cmd')),
    shift: parts.includes('shift'),
    alt: parts.includes('alt') || parts.includes('option'),
  }
  return e.ctrlKey === want.ctrl && e.metaKey === want.meta && e.shiftKey === want.shift && e.altKey === want.alt && e.key.toLowerCase() === key
}
function onGlobalKey(e: KeyboardEvent) {
  if (props.hotkey && matchesHotkey(e, props.hotkey)) {
    e.preventDefault()
    open.value = !open.value
  }
}
onMounted(() => {
  window.addEventListener('keydown', onGlobalKey)
  if (open.value) lockScroll(true)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKey)
  if (open.value) lockScroll(false)
})

/** Texto del atajo para mostrarlo: `meta` → ⌘ en Mac, Ctrl en el resto. */
function itemProps(item: CommandItem, i: number) {
  return {
    id: optionId(i),
    role: 'option',
    'aria-selected': i === activeIndex.value,
    'aria-disabled': item.disabled || undefined,
    onClick: (e: MouseEvent) => choose(item, e),
    onMousemove: () => (activeIndex.value = i),
  }
}
const activatorProps = computed(() => ({
  onClick: () => (open.value = !open.value),
  'aria-haspopup': 'dialog',
  'aria-expanded': open.value,
}))
const scrimColor = computed(() => (typeof props.scrim === 'string' ? props.scrim : undefined))
</script>

<template>
  <slot name="activator" :is-active="open" :props="activatorProps" />
  <Teleport to="body">
    <Transition name="au-cmd">
      <div
        v-if="open"
        class="au-cmd"
        :class="[`au-cmd--${density}`, { 'au-cmd--no-scrim': scrim === false }]"
        :style="{ paddingTop: toUnit(offsetTop), '--_scrim': scrimColor }"
        @mousedown.self="!persistent && (open = false)"
      >
        <div class="au-cmd__panel" role="dialog" aria-modal="true" :aria-label="placeholder ?? t('command.placeholder')" :style="{ maxWidth: toUnit(maxWidth) }">
          <slot name="prepend" />
          <div class="au-cmd__search">
            <AuIcon :name="inputIcon" class="au-cmd__search-icon" />
            <input
              ref="input"
              v-model="search"
              class="au-cmd__input"
              type="text"
              role="combobox"
              autocomplete="off"
              spellcheck="false"
              aria-autocomplete="list"
              :aria-expanded="true"
              :aria-controls="`${id}-list`"
              :aria-activedescendant="activeId"
              :placeholder="placeholder ?? t('command.placeholder')"
              @keydown="onKeydown"
            />
            <AuKbd v-if="!persistent" keys="Esc" class="au-cmd__esc" />
          </div>

          <div :id="`${id}-list`" ref="listEl" class="au-cmd__list" role="listbox" :style="{ maxHeight: toUnit(maxHeight) }">
            <template v-for="(entry, pos) in visible" :key="pos">
              <div v-if="entry.type === 'divider'" class="au-cmd__divider" :class="{ 'au-cmd__divider--inset': entry.inset }" role="separator" />
              <div v-else-if="entry.type === 'subheader'" class="au-cmd__subheader" :class="{ 'au-cmd__subheader--inset': entry.inset }" role="presentation">
                <slot name="list.subheader" :props="{ title: entry.title }">{{ entry.title }}</slot>
              </div>
              <template v-else>
                <slot
                  name="item"
                  :item="entry"
                  :index="indexByPos.get(pos) ?? -1"
                  :active="indexByPos.get(pos) === activeIndex"
                  :props="itemProps(entry, indexByPos.get(pos) ?? -1)"
                >
                  <div
                    v-bind="indexByPos.has(pos) ? itemProps(entry, indexByPos.get(pos)!) : { role: 'option', 'aria-disabled': true }"
                    class="au-cmd__item"
                    :data-active="indexByPos.get(pos) === activeIndex || undefined"
                  >
                    <span v-if="entry.prependIcon || entry.prependAvatar || $slots['item.prepend']" class="au-cmd__item-prepend">
                      <slot name="item.prepend" :item="entry" :index="indexByPos.get(pos) ?? -1">
                        <AuAvatar v-if="entry.prependAvatar" :src="entry.prependAvatar" :name="entry.title" :size="22" />
                        <AuIcon v-else-if="entry.prependIcon" :name="entry.prependIcon" />
                      </slot>
                    </span>
                    <span class="au-cmd__item-text">
                      <span class="au-cmd__item-title"><slot name="item.title" :item="entry" :index="indexByPos.get(pos) ?? -1">{{ entry.title }}</slot></span>
                      <span v-if="entry.subtitle" class="au-cmd__item-subtitle">{{ entry.subtitle }}</span>
                    </span>
                    <span class="au-cmd__item-append">
                      <slot name="item.append" :item="entry" :index="indexByPos.get(pos) ?? -1">
                        <AuKbd v-if="entry.hotkey" :keys="entry.hotkey" />
                        <AuAvatar v-else-if="entry.appendAvatar" :src="entry.appendAvatar" :name="entry.title" :size="22" />
                        <AuIcon v-else-if="entry.appendIcon" :name="entry.appendIcon" />
                      </slot>
                    </span>
                  </div>
                </slot>
              </template>
            </template>
            <div v-if="!actions.length" class="au-cmd__empty" role="status">
              <slot name="no-data">{{ noDataText ?? t('command.noData') }}</slot>
            </div>
          </div>

          <slot name="append">
            <footer v-if="!hideFooter" class="au-cmd__footer" aria-hidden="true">
              <span><AuKbd keys="up" /> <AuKbd keys="down" /> {{ t('command.navigate') }}</span>
              <span><AuKbd keys="↵" /> {{ t('command.select') }}</span>
              <span v-if="!persistent"><AuKbd keys="Esc" /> {{ t('command.close') }}</span>
            </footer>
          </slot>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.au-cmd {
  position: fixed; inset: 0; z-index: 2400;
  display: flex; justify-content: center; align-items: flex-start;
  padding-left: 16px; padding-right: 16px;
  background: var(--_scrim, rgb(0 0 0 / 0.45));
}
.au-cmd--no-scrim { background: transparent; pointer-events: none; }
.au-cmd--no-scrim .au-cmd__panel { pointer-events: auto; }
.au-cmd__panel {
  display: flex; flex-direction: column; width: 100%; overflow: hidden;
  border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-xl);
  background: var(--au-bg-elevated); color: var(--au-text); box-shadow: var(--au-shadow-dialog);
}
.au-cmd__search { display: flex; align-items: center; gap: 10px; padding: 0 12px 0 14px; border-bottom: 1px solid var(--au-border); }
.au-cmd__search-icon { color: var(--au-icon); flex: none; }
.au-cmd__input { flex: 1; min-width: 0; height: 44px; border: 0; outline: none; background: none; color: var(--au-text); font: inherit; font-size: var(--au-text-md); }
.au-cmd__input::placeholder { color: var(--au-text-disabled); }
.au-cmd__esc { flex: none; }
.au-cmd__list { overflow-y: auto; padding: 6px; overscroll-behavior: contain; }
.au-cmd__subheader { padding: 8px 8px 4px; color: var(--au-text-secondary); font-size: var(--au-text-xs); font-weight: var(--au-weight-semibold); text-transform: uppercase; letter-spacing: 0.04em; }
.au-cmd__subheader--inset, .au-cmd__divider--inset { margin-left: 36px; }
.au-cmd__divider { height: 1px; margin: 6px 4px; background: var(--au-border); }
.au-cmd__item { display: flex; align-items: center; gap: 10px; min-height: 34px; padding: 4px 8px; border-radius: var(--au-radius-md); cursor: pointer; }
.au-cmd--compact .au-cmd__item { min-height: 28px; }
.au-cmd--comfortable .au-cmd__item { min-height: 40px; }
.au-cmd__item[data-active] { background: var(--au-bg-selected, var(--au-bg-hover)); }
.au-cmd__item[aria-disabled='true'] { opacity: 0.5; cursor: default; }
.au-cmd__item-prepend, .au-cmd__item-append { display: flex; align-items: center; flex: none; color: var(--au-icon); }
.au-cmd__item-text { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.au-cmd__item-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-cmd__item-subtitle { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-cmd__empty { padding: 24px 8px; text-align: center; color: var(--au-text-secondary); }
.au-cmd__footer { display: flex; gap: 16px; padding: 8px 14px; border-top: 1px solid var(--au-border); color: var(--au-text-secondary); font-size: var(--au-text-xs); }
.au-cmd__footer > span { display: inline-flex; align-items: center; gap: 4px; }

.au-cmd-enter-active, .au-cmd-leave-active { transition: opacity var(--au-duration) var(--au-ease); }
.au-cmd-enter-active .au-cmd__panel, .au-cmd-leave-active .au-cmd__panel { transition: transform var(--au-duration) var(--au-ease); }
.au-cmd-enter-from, .au-cmd-leave-to { opacity: 0; }
.au-cmd-enter-from .au-cmd__panel, .au-cmd-leave-to .au-cmd__panel { transform: scale(0.97) translateY(-6px); }
@media (prefers-reduced-motion: reduce) { .au-cmd-enter-active .au-cmd__panel, .au-cmd-leave-active .au-cmd__panel { transition: none; } }
</style>
