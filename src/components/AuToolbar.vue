<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import AuToolbarTitle from './AuToolbarTitle.vue'
import { useColor, type AuColor } from './color'
import { elevationShadow, roundedValue, toUnit, type AuRounded } from './util'

/**
 * Barra de herramientas: fila de acciones con título opcional y una segunda fila de extensión.
 * Es la misma barra que usa `AuAppBar`, pero sin registrarse en el layout de la app.
 */
export interface ToolbarProps {
  /** Texto del título (también slot `title`). */
  title?: string
  /** Color de fondo: un color del tema o cualquier color CSS. Sin él, el fondo de panel. */
  color?: AuColor
  /** Alto según densidad: `compact` 36px, `comfortable` 44px, `default` 48px, `prominent` 64px. */
  density?: 'default' | 'comfortable' | 'compact' | 'prominent'
  /** Alto en px; manda sobre `density`. */
  height?: number | string
  /** Sin borde inferior ni sombra. */
  flat?: boolean
  /** Sólo ocupa el ancho de su contenido. */
  floating?: boolean
  /** Muestra la fila de extensión aunque no haya slot `extension`. */
  extended?: boolean
  /** Alto de la fila de extensión. */
  extensionHeight?: number | string
  /** Encoge la barra a un botón flotante en la esquina. */
  collapse?: boolean
  /** Imagen de fondo (también slot `image`). */
  image?: string
  /** Borde completo alrededor. */
  border?: boolean
  rounded?: AuRounded
  elevation?: number | string
  /** Etiqueta HTML del elemento raíz. */
  tag?: string
}
const props = withDefaults(defineProps<ToolbarProps>(), { density: 'default', tag: 'header', extensionHeight: 48 })

const heights = { compact: 36, comfortable: 44, default: 48, prominent: 64 }
const colorAttrs = useColor(() => props.color)
const style = computed<CSSProperties>(() => ({
  ...(props.color ? colorAttrs.value.style : {}),
  '--_h': toUnit(props.height ?? heights[props.density]),
  '--_ext': toUnit(props.extensionHeight),
  borderRadius: roundedValue(props.rounded),
  boxShadow: elevationShadow(props.elevation),
}))
</script>

<template>
  <component
    :is="tag"
    class="au-toolbar"
    :class="[
      color ? [...colorAttrs.class, 'au-toolbar--colored'] : null,
      `au-toolbar--${density}`,
      { 'au-toolbar--flat': flat, 'au-toolbar--floating': floating, 'au-toolbar--collapse': collapse, 'au-toolbar--border': border },
    ]"
    :style="style"
  >
    <div v-if="image || $slots.image" class="au-toolbar__image">
      <slot name="image"><img :src="image" alt="" /></slot>
    </div>
    <div class="au-toolbar__content">
      <div v-if="$slots.prepend" class="au-toolbar__prepend"><slot name="prepend" /></div>
      <AuToolbarTitle v-if="title || $slots.title" :text="title"><slot name="title" /></AuToolbarTitle>
      <slot />
      <div v-if="$slots.append" class="au-toolbar__append"><slot name="append" /></div>
    </div>
    <div v-if="extended || $slots.extension" class="au-toolbar__extension"><slot name="extension" /></div>
  </component>
</template>

<style>
.au-toolbar {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: none;
  width: 100%;
  overflow: hidden;
  background: var(--au-bg-panel);
  color: var(--au-text);
  border-bottom: 1px solid var(--au-border-strong);
  transition: max-width var(--au-duration-slow) var(--au-ease-in-out), border-radius var(--au-duration-slow) var(--au-ease);
}
.au-toolbar--colored { background: var(--au-c); color: var(--au-c-on); border-color: transparent; }
.au-toolbar--colored.au-color--neutral { background: var(--au-bg-panel); color: var(--au-text); }
.au-toolbar--flat { border-bottom-color: transparent; box-shadow: none; }
.au-toolbar--border { border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.au-toolbar--floating { display: inline-flex; width: auto; }
.au-toolbar--collapse { max-width: 112px; border-radius: 0 0 var(--au-radius-xl) 0; }
.au-toolbar__image { position: absolute; inset: 0; z-index: 0; }
.au-toolbar__image > img { width: 100%; height: 100%; object-fit: cover; }
.au-toolbar__content,
.au-toolbar__extension { position: relative; z-index: 1; display: flex; align-items: center; gap: var(--au-space-1); padding: 0 var(--au-space-2); }
.au-toolbar__content { height: var(--_h); }
.au-toolbar--prominent .au-toolbar__content { align-items: flex-end; padding-bottom: var(--au-space-2); }
.au-toolbar__extension { height: var(--_ext); }
.au-toolbar__prepend,
.au-toolbar__append { display: flex; align-items: center; gap: var(--au-space-1); flex: none; }
.au-toolbar__append { margin-left: auto; }
</style>
