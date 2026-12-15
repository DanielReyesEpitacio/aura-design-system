<script setup lang="ts" generic="T">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { TabsRoot, TabsList, TabsItem, TabsPanel } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import { collapseHooks } from './transitions'
import type { IconName } from './icons'
import { useColorValue, type AuColor } from './color'

/**
 * Pestañas de Aura Design System.
 * - editor: pestañas de archivos con subrayado de acento y botón de cierre
 * - tool: pestañas compactas de ventana de herramientas
 */
const props = withDefaults(
  defineProps<{
    items: { label: string; value: T; icon?: IconName; closable?: boolean; modified?: boolean }[]
    variant?: 'editor' | 'tool'
    label?: string
    /** Color del texto e icono de la pestaña elegida (del sistema, del tema o CSS). Sin él, el texto normal. */
    color?: AuColor
    /** Color del texto de las pestañas no elegidas. */
    baseColor?: AuColor
    /**
     * Color del indicador que se desliza a la pestaña elegida. En `editor` es la línea inferior
     * (por defecto, el acento); en `tool`, la pastilla de fondo (se usa una versión suave del color).
     */
    sliderColor?: AuColor
  }>(),
  { variant: 'editor' },
)
const model = defineModel<T>()

const toCss = useColorValue()
const colorVars = computed(() => ({
  '--_tab-sel': toCss(props.color),
  '--_tab-base': toCss(props.baseColor),
  '--_ink': toCss(props.sliderColor),
}))
defineEmits<{ close: [value: T] }>()

// Al cerrar una pestaña se encoge y las demás se deslizan a su sitio.
const collapse = collapseHooks('x')

/* Indicador que se desliza hasta la pestaña activa. */
const root = ref<HTMLElement>()
const ink = ref({ x: 0, w: 0, ready: false })
function measure() {
  const tab = root.value?.querySelector<HTMLElement>('.au-tabs__tab[data-selected]')
  ink.value = { ...ink.value, x: tab?.offsetLeft ?? 0, w: tab?.offsetWidth ?? 0 }
}
let ro: ResizeObserver | undefined
onMounted(async () => {
  await nextTick()
  measure()
  // La primera colocación no se anima; a partir de ahí, sí.
  requestAnimationFrame(() => (ink.value.ready = true))
  ro = new ResizeObserver(measure)
  const list = root.value?.querySelector('.au-tabs__list')
  if (list) ro.observe(list)
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => [model.value, props.items.map((i) => i.label).join()], () => nextTick(measure), { flush: 'post' })
</script>

<template>
  <TabsRoot v-model="model">
   <div
     ref="root"
     class="au-tabs"
     :class="[`au-tabs--${variant}`, { 'au-tabs--sel-color': color, 'au-tabs--base-color': baseColor, 'au-tabs--ink-color': sliderColor }]"
     :style="colorVars"
   >
    <TabsList class="au-tabs__list" :label="label">
      <TransitionGroup v-bind="collapse" @after-leave="measure">
      <TabsItem
        v-for="item in items"
        :key="String(item.value)"
        class="au-tabs__tab"
        :value="item.value"
      >
        <slot name="tab" :item="item" :is-selected="model === item.value">
          <AuIcon v-if="item.icon" :name="item.icon" class="au-tabs__icon" />
          <span :class="{ 'au-tabs__modified': item.modified }">{{ item.label }}</span>
        </slot>
        <span
          v-if="item.closable"
          class="au-tabs__close"
          role="button"
          aria-label="Cerrar pestaña"
          @click.stop="$emit('close', item.value)"
        >
          <AuIcon name="close" :size="14" />
        </span>
      </TabsItem>
      </TransitionGroup>
      <div class="au-tabs__spacer" />
      <slot name="actions" />
      <span class="au-tabs__ink" aria-hidden="true" :data-ready="ink.ready || undefined" :style="{ transform: `translateX(${ink.x}px)`, width: `${ink.w}px` }" />
    </TabsList>
    <div class="au-tabs__panels">
      <TabsPanel v-for="item in items" :key="String(item.value)" class="au-tabs__panel" :value="item.value">
        <slot :name="String(item.value)" :item="item" />
      </TabsPanel>
    </div>
   </div>
  </TabsRoot>
</template>

<style>
.au-tabs { display: flex; flex-direction: column; min-height: 0; }
.au-tabs__list {
  position: relative;
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--au-border-strong);
  background: var(--au-bg-panel);
  overflow-x: auto;
}
.au-tabs__spacer { flex: 1; }
.au-tabs__panels { flex: 1; min-height: 0; overflow: auto; }
.au-tabs__panel[hidden] { display: none; }
.au-tabs__panel:focus-visible { outline: none; }

.au-tabs__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  color: var(--au-text);
  white-space: nowrap;
  cursor: pointer;
}
.au-tabs__tab:hover { background: var(--au-bg-hover); }
.au-tabs__tab:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--au-focus); }
.au-tabs__tab[data-disabled] { color: var(--au-text-disabled); cursor: default; }
.au-tabs__icon { color: var(--au-icon); }

/* editor */
.au-tabs--editor .au-tabs__list { height: 38px; }
.au-tabs--editor .au-tabs__tab { padding: 0 8px 0 12px; }
.au-tabs--editor .au-tabs__tab[data-selected] { background: var(--au-bg-canvas); }
.au-tabs__modified { color: var(--au-text-link); }

.au-tabs__close {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: var(--au-radius-sm);
  color: var(--au-icon);
  opacity: 0;
}
.au-tabs__tab:hover .au-tabs__close,
.au-tabs__tab[data-selected] .au-tabs__close { opacity: 1; }
.au-tabs__close:hover { background: var(--au-bg-pressed); }

/* tool */
.au-tabs--tool .au-tabs__list { height: 32px; gap: 2px; padding: 0 6px; border-bottom: 0; }
.au-tabs--tool .au-tabs__tab {
  margin: 4px 0;
  padding: 0 8px;
  border-radius: var(--au-radius-md);
  color: var(--au-text-secondary);
}
.au-tabs--tool .au-tabs__tab[data-selected] { color: var(--au-text); }
.au-tabs--tool .au-tabs__tab:hover:not([data-selected]) { background: var(--au-bg-hover); }
.au-tabs--tool .au-tabs__tab[data-selected]:hover { background: transparent; }

/* indicador deslizante */
.au-tabs__ink {
  position: absolute;
  left: 0;
  pointer-events: none;
}
.au-tabs__ink[data-ready] {
  transition:
    transform var(--au-duration-slow) var(--au-ease-in-out),
    width var(--au-duration-slow) var(--au-ease-in-out);
}
.au-tabs--editor .au-tabs__ink { bottom: 0; height: 3px; border-radius: 2px 2px 0 0; background: var(--au-accent); }
.au-tabs--tool .au-tabs__ink { top: 4px; height: 24px; border-radius: var(--au-radius-md); background: var(--au-bg-pressed); }
.au-tabs--tool .au-tabs__tab { position: relative; z-index: 1; }

/* color / base-color / slider-color */
.au-tabs.au-tabs--sel-color .au-tabs__tab[data-selected],
.au-tabs.au-tabs--sel-color .au-tabs__tab[data-selected] .au-tabs__icon { color: var(--_tab-sel); }
.au-tabs.au-tabs--base-color .au-tabs__tab:not([data-selected]):not([data-disabled]),
.au-tabs.au-tabs--base-color .au-tabs__tab:not([data-selected]):not([data-disabled]) .au-tabs__icon { color: var(--_tab-base); }
.au-tabs--editor.au-tabs--ink-color .au-tabs__ink { background: var(--_ink); }
.au-tabs--tool.au-tabs--ink-color .au-tabs__ink { background: color-mix(in srgb, var(--_ink) 18%, transparent); }
</style>
