<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '../theme'
import { createLayout } from './layout'

/**
 * Raíz de la aplicación, como `v-app`. Crea el layout en el que se colocan `AuAppBar`,
 * `AuNavDrawer`, `AuFooter app` y `AuMain`, pone el fondo y el color del tema y ocupa
 * al menos toda la ventana.
 *
 * ```vue
 * <AuApp>
 *   <AuAppBar title="Acme" />
 *   <AuNavDrawer>…</AuNavDrawer>
 *   <AuMain><AuContainer>…</AuContainer></AuMain>
 * </AuApp>
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Tema solo para la app (si no, el actual de `createAura`). */
    theme?: string
    /** Alto exacto de la ventana en vez de mínimo (para apps que hacen scroll dentro de `AuMain scrollable`). */
    fullHeight?: boolean
    tag?: string
  }>(),
  { tag: 'div' },
)

const layout = createLayout({ root: true })
const t = useTheme()
const resolved = computed(() => (props.theme && props.theme in t.themes.value ? t.resolve(props.theme) : undefined))
</script>

<template>
  <component
    :is="tag"
    class="au-app"
    :class="{ 'au-app--full-height': fullHeight }"
    :data-theme="resolved?.name"
    :data-au-mode="resolved ? (resolved.dark ? 'dark' : 'light') : undefined"
    :data-ready="layout.ready.value || undefined"
  >
    <div class="au-app__wrap">
      <slot />
    </div>
  </component>
</template>

<style>
.au-app {
  display: flex;
  background: var(--au-bg-canvas);
  color: var(--au-text);
  font-family: var(--au-font-sans);
  font-size: var(--au-text-md);
  line-height: var(--au-leading);
}
.au-app__wrap {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
}
.au-app--full-height .au-app__wrap { height: 100vh; height: 100dvh; overflow: hidden; }
</style>
