<script setup lang="ts">
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'

const space = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16]
const radii = [['sm', '3px', 'Checkbox, chips internos'], ['md', '4px', 'Botones, campos, filas'], ['lg', '8px', 'Tarjetas, popups, tablas'], ['xl', '12px', 'Diálogos'], ['full', '999px', 'Badges redondos, switch, tags']]
const sizes = [['--au-control-sm', '24px', 'Botones en barras densas, celdas de tabla'], ['--au-control-md', '28px', 'Tamaño por defecto de todos los controles'], ['--au-control-lg', '32px', 'Acciones destacadas, formularios espaciosos'], ['--au-row', '24px', 'Filas de menús, árboles y listas']]
const shadows = [['--au-shadow-popup', 'Menús, select, tooltips, popovers'], ['--au-shadow-dialog', 'Diálogos, drawers, toasts']]
const motion = [['--au-duration', '120ms', 'Hover, color, bordes'], ['--au-duration-slow', '240ms', 'Entradas de paneles y toasts'], ['--au-ease', 'cubic-bezier(.2,0,0,1)', 'Estándar'], ['--au-ease-out', 'cubic-bezier(.16,1,.3,1)', 'Elementos que entran']]
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Espaciado y forma"
    description="Rejilla de 4px, radios pequeños, sombras sólo en lo que flota y movimiento corto. Respeta prefers-reduced-motion automáticamente."
    :dos="['Separa grupos relacionados con 8–12px y secciones con 24–32px.', 'Usa sombra sólo en elementos que flotan sobre otros.', 'Alinea controles de una misma fila a la misma altura (28px).']"
    :donts="['No uses valores fuera de la escala (13px, 22px…).', 'No pongas sombra a tarjetas en reposo; usa borde.', 'No animes más de 240ms en la interfaz de trabajo.']"
  >
    <Example title="Escala de espaciado" description="Tokens --au-space-N; el valor es N × 4px.">
      <div class="sp-scale">
        <div v-for="n in space" :key="n" class="sp-scale__item">
          <span class="sp-scale__bar" :style="{ width: `var(--au-space-${n})`, height: `var(--au-space-${n})` }" />
          <code>{{ n }}</code>
          <span class="doc-muted">{{ n * 4 }}px</span>
        </div>
      </div>
    </Example>

    <Example title="Radios">
      <div v-for="[r, v, use] in radii" :key="r" class="sp-radius">
        <span class="sp-radius__box" :style="{ borderRadius: `var(--au-radius-${r})` }" />
        <code>--au-radius-{{ r }}</code>
        <span class="doc-muted">{{ v }} · {{ use }}</span>
      </div>
    </Example>

    <Example title="Tamaños de control" column>
      <div v-for="[t, v, use] in sizes" :key="t" class="sp-size">
        <span class="sp-size__bar" :style="{ height: `var(${t})` }" />
        <code>{{ t }}</code><span>{{ v }}</span><span class="doc-muted">{{ use }}</span>
      </div>
    </Example>

    <Example title="Elevación" panel>
      <div v-for="[t, use] in shadows" :key="t" class="sp-shadow" :style="{ boxShadow: `var(${t})` }">
        <code>{{ t }}</code>
        <span class="doc-muted">{{ use }}</span>
      </div>
    </Example>

    <Example title="Movimiento" column>
      <div v-for="[t, v, use] in motion" :key="t" class="sp-size">
        <code>{{ t }}</code><span>{{ v }}</span><span class="doc-muted">{{ use }}</span>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.sp-scale { display: flex; align-items: flex-end; flex-wrap: wrap; gap: 20px; }
.sp-scale__item { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.sp-scale__bar { display: block; background: var(--au-accent); border-radius: 2px; }
.sp-radius { display: flex; flex-direction: column; gap: 6px; width: 150px; }
.sp-radius__box { width: 64px; height: 64px; border: 1.5px solid var(--au-accent); background: var(--au-accent-subtle); }
.sp-size { display: grid; grid-template-columns: 60px 160px 60px 1fr; align-items: center; gap: 12px; }
.sp-size__bar { width: 60px; border-radius: var(--au-radius-md); background: var(--au-accent-subtle); border: 1px solid var(--au-info-border); }
.sp-shadow { display: flex; flex-direction: column; gap: 4px; width: 240px; padding: 20px; border-radius: var(--au-radius-lg); background: var(--au-bg-elevated); }
</style>
