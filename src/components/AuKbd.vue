<script setup lang="ts">
import { computed } from 'vue'
import { useColor, type AuColor } from './color'
import { useLocale } from './locale'

/**
 * Atajo de teclado. Se dibuja tecla por tecla y adapta los nombres al sistema:
 * `meta` (o `cmd`) es ⌘ en Mac y Ctrl en el resto; `alt`, `shift` y `ctrl` pasan a ⌥ ⇧ ⌃ en Mac.
 *
 * - `+` une teclas pulsadas a la vez: `ctrl+shift+p`.
 * - `-` separa pasos de una secuencia: `ctrl+k-ctrl+s` (primero Ctrl+K, luego Ctrl+S).
 * - Un espacio separa alternativas: `meta+k ctrl+/`.
 *
 * `display-mode`: `symbol` (⌘ ⇧ ↵, por defecto en Mac), `text` (Ctrl, Shift, Enter) o `auto`.
 * `variant`: elevated (por defecto), flat, tonal, outlined, text o contained (todo en una sola caja).
 * `key-map` cambia o añade nombres de teclas.
 *
 * @example
 * <AuKbd keys="meta+shift+p" />
 * <AuKbd keys="ctrl+k-ctrl+s" variant="contained" />
 */
const props = withDefaults(
  defineProps<{
    keys: string
    displayMode?: 'auto' | 'symbol' | 'text'
    platform?: 'auto' | 'mac' | 'pc'
    variant?: 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'contained'
    color?: AuColor
    /** Nombres propios: `{ esc: 'Escape', meta: 'Win' }`. */
    keyMap?: Record<string, string>
    /** Pegado al texto, sin márgenes extra (dentro de un párrafo). */
    inline?: boolean
    disabled?: boolean
  }>(),
  { displayMode: 'auto', platform: 'auto', variant: 'elevated' },
)
defineSlots<{ key?(p: { keyName: string; raw: string; index: number }): unknown }>()
const { t } = useLocale()

const isMac = computed(() =>
  props.platform === 'auto'
    ? typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
    : props.platform === 'mac',
)
const symbols = computed(() => (props.displayMode === 'auto' ? isMac.value : props.displayMode === 'symbol'))

const TEXT: Record<string, string> = {
  ctrl: 'Ctrl', control: 'Ctrl', shift: 'Shift', mayús: 'Mayús', alt: 'Alt', option: 'Alt', enter: 'Enter', return: 'Enter',
  esc: 'Esc', escape: 'Esc', tab: 'Tab', space: 'Espacio', backspace: 'Retroceso', delete: 'Supr', del: 'Supr',
  up: '↑', down: '↓', left: '←', right: '→', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→',
  home: 'Inicio', end: 'Fin', pageup: 'RePág', pagedown: 'AvPág', plus: '+', minus: '-',
}
const SYMBOL: Record<string, string> = {
  meta: '⌘', cmd: '⌘', command: '⌘', ctrl: '⌃', control: '⌃', shift: '⇧', mayús: '⇧', alt: '⌥', option: '⌥',
  enter: '↵', return: '↵', tab: '⇥', backspace: '⌫', delete: '⌦', del: '⌦', esc: '⎋', escape: '⎋', space: '␣',
  pageup: '⇞', pagedown: '⇟', home: '↖', end: '↘',
}
function label(raw: string) {
  const k = raw.trim().toLowerCase()
  if (props.keyMap?.[k]) return props.keyMap[k]
  if (k === 'meta' || k === 'cmd' || k === 'command') return isMac.value ? '⌘' : 'Ctrl'
  if (symbols.value && SYMBOL[k]) return SYMBOL[k]
  if (TEXT[k]) return TEXT[k]
  return raw.length === 1 ? raw.toUpperCase() : raw[0]!.toUpperCase() + raw.slice(1)
}

/** Separa por `+` sin perder la tecla `+` misma (`ctrl++`). */
function splitCombo(combo: string) {
  const out: string[] = []
  let cur = ''
  for (const ch of combo) {
    if (ch === '+' && cur) { out.push(cur); cur = '' }
    else cur += ch
  }
  if (cur) out.push(cur)
  return out
}
/** Separa pasos por `-` cuando hay combinación a ambos lados (`ctrl+-` es la tecla menos). */
function splitSequence(alt: string) {
  return alt.split(/(?<=[^+\s])-(?=\S)/)
}

const groups = computed(() =>
  props.keys
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((alt) => splitSequence(alt).map((step) => splitCombo(step).map((raw) => ({ raw, name: label(raw) })))),
)
const colorAttrs = useColor(() => props.color)
const aria = computed(() =>
  groups.value.map((g) => g.map((s) => s.map((k) => k.name).join('+')).join(` ${t('hotkey.then')} `)).join(` ${t('hotkey.or')} `),
)
</script>

<template>
  <span
    class="au-kbd-group"
    :class="[`au-kbd-group--${variant}`, colorAttrs.class, { 'au-kbd-group--inline': inline, 'au-kbd-group--disabled': disabled }]"
    :style="colorAttrs.style"
    role="img"
    :aria-label="aria"
  >
    <template v-for="(alt, a) in groups" :key="a">
      <span v-if="a > 0" class="au-kbd-group__sep" aria-hidden="true">{{ t('hotkey.or') }}</span>
      <template v-for="(step, s) in alt" :key="s">
        <span v-if="s > 0" class="au-kbd-group__then" aria-hidden="true">{{ t('hotkey.then') }}</span>
        <span class="au-kbd-group__combo" aria-hidden="true">
          <template v-for="(k, i) in step" :key="i">
            <span v-if="i > 0 && variant === 'contained'" class="au-kbd-group__plus">+</span>
            <kbd class="au-kbd"><slot name="key" :key-name="k.name" :raw="k.raw" :index="i">{{ k.name }}</slot></kbd>
          </template>
        </span>
      </template>
    </template>
  </span>
</template>

<style>
.au-kbd-group { display: inline-flex; align-items: center; gap: 4px; vertical-align: middle; }
.au-kbd-group__combo { display: inline-flex; align-items: center; gap: 3px; }
.au-kbd-group__sep, .au-kbd-group__then { font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.au-kbd-group--inline { vertical-align: baseline; }
.au-kbd-group--disabled { opacity: 0.5; }

.au-kbd-group--flat .au-kbd { border-color: transparent; border-bottom-width: 1px; background: var(--au-bg-hover); }
.au-kbd-group--tonal .au-kbd { border-color: transparent; border-bottom-width: 1px; background: var(--au-c-subtle); color: var(--au-c-text); }
.au-kbd-group--outlined .au-kbd { border-bottom-width: 1px; background: transparent; }
.au-kbd-group--text .au-kbd { border-color: transparent; background: none; min-width: 0; padding: 0 1px; }
.au-kbd-group--contained .au-kbd-group__combo {
  gap: 1px;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--au-border-control);
  border-bottom-width: 2px;
  border-radius: var(--au-radius-md);
  background: var(--au-bg-canvas);
  color: var(--au-text-secondary);
  font-size: var(--au-text-xs);
}
.au-kbd-group--contained .au-kbd { min-width: 0; height: auto; padding: 0; border: 0; background: none; }
.au-kbd-group--contained .au-kbd-group__plus { opacity: 0.6; }
.au-kbd-group:not(.au-color--neutral):is(.au-kbd-group--elevated, .au-kbd-group--outlined) .au-kbd { border-color: var(--au-c-border); color: var(--au-c-text); }
</style>
