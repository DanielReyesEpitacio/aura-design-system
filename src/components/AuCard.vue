<script setup lang="ts">
import { computed, Fragment, getCurrentInstance, useSlots, type CSSProperties, type VNode } from 'vue'
import AuCardItem from './AuCardItem.vue'
import AuCardTitle from './AuCardTitle.vue'
import AuCardSubtitle from './AuCardSubtitle.vue'
import AuCardText from './AuCardText.vue'
import AuCardActions from './AuCardActions.vue'
import { useColor, useColorValue, type AuColor } from './color'
import { elevationShadow, roundedValue, useDimensions, type AuRounded, type DimensionProps } from './util'
import type { IconName } from './icons'

/**
 * Tarjeta: cabecera (título, subtítulo, icono o avatar), contenido, acciones al pie e imagen de fondo.
 *
 * Se puede usar con props y slots (`title`, `subtitle`, `text`, `#actions`…) o componiendo las piezas
 * `AuCardItem`, `AuCardTitle`, `AuCardSubtitle`, `AuCardText` y `AuCardActions`. Si el contenido es
 * texto suelto, la tarjeta le pone relleno; si usas las piezas, cada una trae el suyo.
 */
export interface CardProps extends DimensionProps {
  /** Título de la cabecera. */
  title?: string | number
  /** Subtítulo de la cabecera. */
  subtitle?: string | number
  /** Texto del cuerpo (como un `AuCardText`). */
  text?: string | number
  /** Icono delante del título. */
  prependIcon?: IconName
  /** Alias de `prependIcon`. */
  icon?: IconName
  /** Icono detrás del título. */
  appendIcon?: IconName
  /** Avatar (URL) delante del título. */
  prependAvatar?: string
  /** Avatar (URL) detrás del título. */
  appendAvatar?: string
  /** Imagen de fondo (URL); el contenido va encima. */
  image?: string
  /** Estilo: `outlined` (por defecto), `elevated`, `flat`, `tonal`, `text` o `plain`. */
  variant?: 'outlined' | 'elevated' | 'flat' | 'tonal' | 'text' | 'plain'
  /** Color: del sistema (`primary`, `success`…), de tu tema o CSS. Rellena en `flat`/`elevated`, tiñe en el resto. */
  color?: AuColor
  /** Sombra de 0 a 5. */
  elevation?: number | string
  /** Sin sombra. */
  flat?: boolean
  /** Sombra y borde más marcados al pasar el ratón. */
  hover?: boolean
  /** Se comporta como enlace o botón: cursor, foco y realce al pasar el ratón. Automático con `href`/`to`. */
  link?: boolean
  /** Alias de `link`. */
  interactive?: boolean
  /** URL: la tarjeta es un `<a>`. */
  href?: string
  /** Ruta de vue-router (si la app lo tiene). */
  to?: string | Record<string, unknown>
  /** Atenuada y sin interacción. */
  disabled?: boolean
  /** Barra de carga arriba. `true` usa el color de la tarjeta (o `primary`); o pasa un color. */
  loading?: boolean | AuColor
  /** Borde de acento, para marcar la tarjeta elegida. */
  selected?: boolean
  /** Radio: `sm`, `md`, `lg`, `xl`, `full`, un número en px o `0`. */
  rounded?: AuRounded
  /** Esquinas rectas. */
  tile?: boolean
  /** Altura de la cabecera: `default`, `comfortable` o `compact`. */
  density?: 'default' | 'comfortable' | 'compact'
  /** Relleno del contenido suelto: `md` (16 px), `sm` (12 px) o `none`. */
  padding?: 'none' | 'sm' | 'md'
  /** Etiqueta HTML de la raíz (sin `href`/`to`). */
  tag?: string
}
const props = withDefaults(defineProps<CardProps>(), {
  variant: 'outlined',
  padding: 'md',
  tag: 'div',
  loading: false,
  rounded: undefined,
})

const slots = useSlots()
defineSlots<{
  /** Contenido. Texto suelto lleva relleno; las piezas `AuCard*` se colocan tal cual. */
  default?: () => unknown
  /** Sustituye toda la cabecera. */
  item?: () => unknown
  /** Delante del título (icono, avatar…). */
  prepend?: () => unknown
  /** Detrás del título, arriba a la derecha (menú, botón de cerrar…). */
  append?: () => unknown
  title?: () => unknown
  subtitle?: () => unknown
  /** Cuerpo de texto (como `text`). */
  text?: () => unknown
  /** Acciones al pie (como un `AuCardActions`). */
  actions?: () => unknown
  /** Pie con línea divisoria y botones a la derecha. */
  footer?: () => unknown
  /** Fondo a medida en lugar de `image`. */
  image?: () => unknown
  /** Barra de carga a medida. */
  loader?: (scope: { color: string | undefined; isActive: boolean }) => unknown
}>()

const toCss = useColorValue()
const colorAttrs = useColor(() => props.color)
const dims = useDimensions(props)

// vue-router es opcional: si la app lo tiene se usa RouterLink.
const RouterLink = getCurrentInstance()?.appContext.components.RouterLink
const isLink = computed(() => !props.disabled && (props.link || props.interactive || !!props.href || !!props.to))
const tagName = computed(() => (props.to && RouterLink ? RouterLink : props.href || props.to ? 'a' : props.tag))
const linkAttrs = computed(() => {
  if (props.disabled) return {}
  if (props.to && RouterLink) return { to: props.to }
  if (props.href || props.to) return { href: props.href ?? (typeof props.to === 'string' ? props.to : undefined) }
  return props.link || props.interactive ? { tabindex: 0 } : {}
})

const loaderColor = computed(() => {
  if (!props.loading) return undefined
  return toCss(typeof props.loading === 'string' ? props.loading : props.color ?? 'primary')
})

const hasItem = computed(
  () => !!(slots.item || props.title != null || props.subtitle != null || slots.title || slots.subtitle || slots.prepend || slots.append || props.prependIcon || props.icon || props.appendIcon || props.prependAvatar || props.appendAvatar),
)

const style = computed<CSSProperties>(() => ({
  ...dims.value,
  ...(props.color ? colorAttrs.value.style : {}),
  borderRadius: props.tile ? '0' : roundedValue(props.rounded),
  boxShadow: props.flat ? 'none' : elevationShadow(props.elevation),
}))

const parts = new Set<unknown>([AuCardItem, AuCardTitle, AuCardSubtitle, AuCardText, AuCardActions])
/** `true` si el contenido trae piezas de tarjeta: entonces no se envuelve en un cuerpo con relleno. */
function composed(nodes: VNode[] | undefined): boolean {
  return !!nodes?.some((n) => parts.has(n.type) || (n.type === Fragment && Array.isArray(n.children) && composed(n.children as VNode[])))
}
</script>

<template>
  <component
    :is="tagName"
    class="au-card"
    :class="[
      `au-card--${variant}`,
      `au-card--pad-${padding}`,
      color ? colorAttrs.class : undefined,
      {
        'au-card--colored': !!color,
        'au-card--link': isLink,
        'au-card--hover': hover,
        'au-card--image': !!(image || $slots.image),
        'au-card--disabled': disabled,
      },
    ]"
    :style="style"
    :data-selected="selected || undefined"
    :aria-disabled="disabled || undefined"
    :aria-busy="loading ? true : undefined"
    v-bind="linkAttrs"
  >
    <div v-if="image || $slots.image" class="au-card__image">
      <slot name="image"><img :src="image" alt="" /></slot>
    </div>

    <slot name="loader" :color="loaderColor" :is-active="!!loading">
      <div v-if="loading" class="au-card__loader" :style="{ '--_loader': loaderColor }" role="progressbar" />
    </slot>

    <slot name="item">
      <AuCardItem
        v-if="hasItem"
        :title="title"
        :subtitle="subtitle"
        :prepend-icon="prependIcon ?? icon"
        :append-icon="appendIcon"
        :prepend-avatar="prependAvatar"
        :append-avatar="appendAvatar"
        :density="density"
      >
        <template v-if="$slots.prepend" #prepend><slot name="prepend" /></template>
        <template v-if="$slots.append" #append><slot name="append" /></template>
        <template v-if="$slots.title" #title><slot name="title" /></template>
        <template v-if="$slots.subtitle" #subtitle><slot name="subtitle" /></template>
      </AuCardItem>
    </slot>

    <AuCardText v-if="text != null || $slots.text"><slot name="text">{{ text }}</slot></AuCardText>

    <template v-if="$slots.default">
      <slot v-if="composed($slots.default())" />
      <div v-else class="au-card__body"><slot /></div>
    </template>

    <AuCardActions v-if="$slots.actions"><slot name="actions" /></AuCardActions>
    <footer v-if="$slots.footer" class="au-card__footer"><slot name="footer" /></footer>
  </component>
</template>

<style>
.au-card {
  --_p: 16px;
  position: relative; display: flex; flex-direction: column; min-width: 0; overflow: hidden;
  border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg);
  background: var(--au-bg-canvas); color: var(--au-text-primary); text-decoration: none;
  transition: border-color var(--au-duration) var(--au-ease), box-shadow var(--au-duration) var(--au-ease), background-color var(--au-duration) var(--au-ease);
}
.au-card--pad-sm { --_p: 12px; }
.au-card--pad-none { --_p: 0; }

/* Variantes */
.au-card--elevated { border-color: transparent; box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); }
.au-card--flat { border-color: transparent; background: var(--au-bg-raised, var(--au-bg-canvas)); }
.au-card--tonal { border-color: transparent; background: var(--au-bg-raised, var(--au-bg-canvas)); }
.au-card--text, .au-card--plain { border-color: transparent; background: transparent; }

.au-card--colored.au-card--elevated, .au-card--colored.au-card--flat { background: var(--au-c); color: var(--au-c-on); --au-card-subtle: color-mix(in srgb, var(--au-c-on) 75%, transparent); }
.au-card--colored.au-card--tonal { background: var(--au-c-subtle); color: var(--au-c-text); --au-card-subtle: color-mix(in srgb, var(--au-c-text) 75%, transparent); }
.au-card--colored.au-card--outlined { border-color: var(--au-c-border, var(--au-c)); color: var(--au-c-text); --au-card-subtle: color-mix(in srgb, var(--au-c-text) 75%, transparent); }
.au-card--colored.au-card--text, .au-card--colored.au-card--plain { color: var(--au-c-text); --au-card-subtle: color-mix(in srgb, var(--au-c-text) 75%, transparent); }

/* Interacción */
.au-card--link { cursor: pointer; }
.au-card--link:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 2px; }
.au-card--link:hover, .au-card--hover:hover { border-color: var(--au-border-control-hover); box-shadow: var(--au-shadow-popup); }
.au-card--colored.au-card--link:hover, .au-card--colored.au-card--hover:hover { border-color: var(--au-c-border, var(--au-c)); }
.au-card--text.au-card--link:hover, .au-card--plain.au-card--link:hover { box-shadow: none; background: var(--au-bg-hover, rgb(127 127 127 / 0.08)); }
.au-card[data-selected] { border-color: var(--au-accent); box-shadow: 0 0 0 1px var(--au-accent); }
.au-card--disabled { opacity: 0.55; pointer-events: none; user-select: none; }

/* Imagen de fondo */
.au-card__image { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
.au-card__image > img { width: 100%; height: 100%; object-fit: cover; display: block; }
.au-card--image > :not(.au-card__image) { position: relative; z-index: 1; }

/* Carga */
.au-card__loader { position: absolute !important; inset: 0 0 auto; z-index: 2 !important; height: 2px; overflow: hidden; background: color-mix(in srgb, var(--_loader) 20%, transparent); }
.au-card__loader::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 40%; background: var(--_loader); animation: au-card-loader 1.2s var(--au-ease) infinite; }
@keyframes au-card-loader { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (prefers-reduced-motion: reduce) { .au-card__loader::after { animation-duration: 3s; } }

/* Contenido suelto y pie */
.au-card__body { flex: 1 1 auto; min-width: 0; padding: var(--_p); }
.au-card-item + .au-card__body, .au-card-item + .au-card-text { padding-top: 0; }
.au-card-text + .au-card__body { padding-top: 0; }
.au-card__footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 10px 16px; border-top: 1px solid var(--au-border); }
</style>
