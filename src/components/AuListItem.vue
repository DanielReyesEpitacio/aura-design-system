<script setup lang="ts">
import { computed, getCurrentInstance, inject, useAttrs } from 'vue'
import AuIcon from './AuIcon.vue'
import AuAvatar from './AuAvatar.vue'
import type { IconName } from './icons'
import { AuListDepthKey, useList, type ListDensity, type ListLines } from './list'
import { roundedValue, type AuRounded } from './util'
import { useColorValue } from './color'

/**
 * Fila de una lista: icono o avatar delante, título, subtítulo y acciones detrás.
 * Dentro de un `AuList` `selectable`/`activatable` se elige o activa al pulsarla;
 * con `to` o `href` es un enlace.
 */
export interface ListItemProps {
  title?: string | number
  subtitle?: string | number
  /** Valor para la selección / activación de la lista. Por defecto, el título. */
  value?: unknown
  /** Fuerza el estado activo (resaltado). */
  active?: boolean
  /** Color del estado activo. */
  color?: string
  /** Color del texto e iconos en reposo. */
  baseColor?: string
  prependIcon?: IconName
  appendIcon?: IconName
  /** Imagen de avatar delante (URL). */
  prependAvatar?: string
  /** Imagen de avatar detrás (URL). */
  appendAvatar?: string
  /** Ruta de vue-router (o URL si la app no usa vue-router). */
  to?: string
  /** Enlace normal. */
  href?: string
  /** Se marca activo con la ruta exacta (no con sus subrutas). */
  exact?: boolean
  /** Fuerza el aspecto pulsable (hover y foco) aunque no tenga acción. */
  link?: boolean
  disabled?: boolean
  /** Alto mínimo según líneas de texto. Por defecto el de la lista. */
  lines?: ListLines
  /** Estilo de menú lateral. Por defecto el de la lista. */
  nav?: boolean
  density?: ListDensity
  rounded?: AuRounded
  /** Menos espacio entre icono y texto. */
  slim?: boolean
  /** `text` (por defecto), `tonal` (fondo suave siempre) o `plain`. */
  variant?: 'text' | 'tonal' | 'plain'
  /** Etiqueta HTML del elemento raíz. */
  tag?: string
}
const props = withDefaults(defineProps<ListItemProps>(), { active: undefined, nav: undefined, slim: undefined, variant: 'text', link: undefined })
const emit = defineEmits<{
  /** Pulsación (ratón, Enter o Espacio). */
  click: [e: MouseEvent | KeyboardEvent]
}>()
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()

const toCss = useColorValue()
const list = useList()
const depth = inject(AuListDepthKey, 0)
const hasClickListener = !!getCurrentInstance()?.vnode.props?.onClick
const isGroupActivator = computed(() => 'aria-expanded' in attrs)
const id = computed(() => props.value ?? props.title)

// vue-router es opcional: si la app lo tiene se usa RouterLink.
const instance = getCurrentInstance()
const RouterLink = instance?.appContext.components.RouterLink
const router = instance?.appContext.config.globalProperties.$router as { currentRoute?: { value: { path: string } } } | undefined
const routeActive = computed(() => {
  if (!props.to || !router?.currentRoute) return false
  const path = router.currentRoute.value.path
  return props.exact ? path === props.to : path === props.to || path.startsWith(`${props.to.replace(/\/$/, '')}/`)
})

const isDisabled = computed(() => props.disabled || !!list?.disabled.value)
const isSelected = computed(() => !!list?.selectable.value && list.isSelected(id.value))
const isActivated = computed(() => !!list?.activatable.value && list.isActivated(id.value))
const isActive = computed(() => props.active ?? (isSelected.value || isActivated.value || routeActive.value))
const isLink = computed(() => !!(props.to || props.href))
const isClickable = computed(
  () => !isDisabled.value && (props.link ?? (isLink.value || isGroupActivator.value || !!list?.selectable.value || !!list?.activatable.value || hasClickListener)),
)

const tagName = computed(() => (props.to && RouterLink ? RouterLink : props.href || props.to ? 'a' : props.tag ?? 'div'))
const linkAttrs = computed(() => (props.to && RouterLink ? { to: props.to } : props.href || props.to ? { href: props.href ?? props.to } : {}))

function onClick(e: MouseEvent | KeyboardEvent) {
  if (isDisabled.value) return e.preventDefault()
  emit('click', e)
  if (isGroupActivator.value) return
  if (list?.selectable.value) list.select(id.value, !isSelected.value, true, e)
  if (list?.activatable.value) list.activate(id.value, !isActivated.value, true, e)
  list?.onLeafClick()
}
function onKeydown(e: KeyboardEvent) {
  if (e.target !== e.currentTarget) return
  if (e.key === 'Enter' || (e.key === ' ' && !isLink.value)) {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).click()
  }
}

const density = computed(() => props.density ?? list?.density.value ?? 'default')
const lines = computed(() => props.lines ?? list?.lines.value ?? 'one')
const slots = defineSlots<{
  prepend?(p: { isActive: boolean; isSelected: boolean; select: (v: boolean) => void }): unknown
  append?(p: { isActive: boolean; isSelected: boolean; select: (v: boolean) => void }): unknown
  title?(p: { title?: string | number }): unknown
  subtitle?(p: { subtitle?: string | number }): unknown
  default?(p: { isActive: boolean; isSelected: boolean; select: (v: boolean) => void }): unknown
}>()
const slotProps = computed(() => ({
  isActive: isActive.value,
  isSelected: isSelected.value,
  select: (v: boolean) => list?.select(id.value, v, true),
}))
</script>

<template>
  <component
    :is="tagName"
    v-bind="{ ...linkAttrs, ...attrs }"
    class="au-list-item"
    :class="[
      `au-list-item--${density}`,
      `au-list-item--${variant}`,
      lines ? `au-list-item--${lines}-line` : null,
      {
        'au-list-item--nav': nav ?? list?.nav.value,
        'au-list-item--slim': slim ?? list?.slim.value,
        'au-list-item--link': isClickable,
        'au-list-item--active': isActive,
      },
    ]"
    :style="{ '--_depth': depth, '--_active': toCss(color ?? list?.color.value), color: toCss(baseColor), borderRadius: roundedValue(rounded) }"
    :tabindex="isClickable ? 0 : undefined"
    :role="list?.selectable.value ? 'option' : isClickable && !isLink ? 'button' : list ? 'listitem' : undefined"
    :aria-selected="list?.selectable.value ? isSelected : undefined"
    :aria-current="isActive && isLink ? 'page' : undefined"
    :aria-disabled="isDisabled || undefined"
    @click="onClick"
    @keydown="onKeydown"
  >
    <div v-if="slots.prepend || prependIcon || prependAvatar" class="au-list-item__prepend">
      <slot name="prepend" v-bind="slotProps">
        <AuAvatar v-if="prependAvatar" :name="String(title ?? '')" :src="prependAvatar" :size="28" />
        <AuIcon v-if="prependIcon" :name="prependIcon" class="au-list-item__icon" />
      </slot>
    </div>
    <div class="au-list-item__content">
      <div v-if="title != null || slots.title" class="au-list-item__title"><slot name="title" :title="title">{{ title }}</slot></div>
      <div v-if="subtitle != null || slots.subtitle" class="au-list-item__subtitle"><slot name="subtitle" :subtitle="subtitle">{{ subtitle }}</slot></div>
      <slot v-bind="slotProps" />
    </div>
    <div v-if="slots.append || appendIcon || appendAvatar" class="au-list-item__append">
      <slot name="append" v-bind="slotProps">
        <AuIcon v-if="appendIcon" :name="appendIcon" class="au-list-item__icon" />
        <AuAvatar v-if="appendAvatar" :name="String(title ?? '')" :src="appendAvatar" :size="28" />
      </slot>
    </div>
  </component>
</template>

<style>
.au-list-item {
  --_h: 32px;
  --_gap: 10px;
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--_gap);
  min-height: var(--_h);
  padding: 4px 12px 4px calc(12px + var(--_depth, 0) * var(--_indent, 20px));
  color: inherit;
  text-decoration: none;
  outline: none;
  transition: background-color var(--au-duration-instant) var(--au-ease);
}
.au-list-item--comfortable { --_h: 28px; }
.au-list-item--compact { --_h: var(--au-row); padding-block: 2px; }
.au-list-item--two-line { --_h: 48px; }
.au-list-item--three-line { --_h: 64px; align-items: flex-start; }
.au-list-item--slim { --_gap: 6px; }
.au-list-item--nav { border-radius: var(--au-radius-md); padding-right: 8px; }
.au-list-item--link { cursor: pointer; user-select: none; }
.au-list-item--link:hover { background: var(--au-bg-hover); }
.au-list-item:focus-visible { box-shadow: inset 0 0 0 2px var(--au-focus); }
.au-list-item--tonal { background: var(--au-bg-panel); }
.au-list-item--active { background: color-mix(in srgb, var(--_active, var(--au-accent)) 16%, transparent); }
.au-list-item--active:hover { background: color-mix(in srgb, var(--_active, var(--au-accent)) 22%, transparent); }
.au-list-item--active .au-list-item__title,
.au-list-item--active .au-list-item__icon { color: var(--_active, var(--au-text-link)); }
.au-list-item--plain.au-list-item--active { background: none; }
.au-list-item[aria-disabled='true'] { color: var(--au-text-disabled); cursor: default; pointer-events: none; }
.au-list-item__prepend,
.au-list-item__append { display: flex; align-items: center; gap: 6px; flex: none; }
.au-list-item__append { margin-left: auto; color: var(--au-text-secondary); }
.au-list-item__icon { color: var(--au-icon); }
.au-list-item__content { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
.au-list-item__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-list-item__subtitle { color: var(--au-text-secondary); font-size: var(--au-text-sm); overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1; }
.au-list-item--two-line .au-list-item__subtitle { -webkit-line-clamp: 1; }
.au-list-item--three-line .au-list-item__subtitle { -webkit-line-clamp: 2; }
</style>
