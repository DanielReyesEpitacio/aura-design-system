<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuButton, AuSegmented, AuMenu, AuSelect, AuTooltip, AuDialog, AuDrawer, AuAccordion, AuTabs, AuSwitch, AuCheckbox,
  AuRadioGroup, AuBarChart, AuLineChart, AuTag, useToast, useTheme, useMotion,
} from '../../../components'

const toast = useToast()
const theme = useTheme()
const motion = useMotion()

const durations = [
  { token: 'instant', ms: 80, use: 'Hover, color de filas y opciones' },
  { token: 'fast', ms: 120, use: 'Controles (check, switch, foco) y salidas' },
  { token: 'medium', ms: 180, use: 'Menús, tooltips, popovers, pestañas' },
  { token: 'slow', ms: 240, use: 'Diálogos, desplegables, cambio de página' },
  { token: 'slower', ms: 360, use: 'Drawers, gráficos, cambio de tema' },
]
const easings = [
  { token: 'ease-out', bez: [0.16, 1, 0.3, 1], use: 'Entradas: llega rápido y se posa' },
  { token: 'ease-in', bez: [0.4, 0, 1, 1], use: 'Salidas: se va sin rebote' },
  { token: 'ease', bez: [0.2, 0, 0, 1], use: 'Cambios de estado en sitio' },
  { token: 'ease-in-out', bez: [0.65, 0, 0.35, 1], use: 'Desplazamientos de A a B (pestañas, acordeón)' },
  { token: 'ease-spring', bez: [0.34, 1.56, 0.64, 1], use: 'Pequeños rebotes: check, switch, pulsar' },
]
const curve = (b: number[]) => `M0,60 C${b[0]! * 100},${60 - b[1]! * 60} ${b[2]! * 100},${60 - b[3]! * 60} 100,0`

const playing = ref(false)
function play() {
  playing.value = false
  requestAnimationFrame(() => requestAnimationFrame(() => (playing.value = true)))
}

/* demos */
const dialog = ref(false)
const drawer = ref(false)
const tab = ref('a')
const sw = ref(false)
const chk = ref(false)
const radio = ref('a')
const acc = ref<string[]>([])
const sel = ref('eu')
let seed = 1
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280), seed / 233280)
const bars = ref([120, 90, 140, 70, 160, 110, 95])
const line = ref([12, 18, 15, 22, 26, 24, 31])
function shuffleData() {
  bars.value = bars.value.map(() => Math.round(50 + rnd() * 130))
  line.value = line.value.map(() => Math.round(10 + rnd() * 25))
}
const items = ref(['Diseño', 'Producto', 'Datos', 'Soporte'])
const pool = ['Ventas', 'Legal', 'Finanzas', 'Marketing', 'Infra', 'Seguridad']
function addItem() { const n = pool.find((p) => !items.value.includes(p)); if (n) items.value.splice(Math.floor(rnd() * (items.value.length + 1)), 0, n) }
function shuffleItems() { items.value = [...items.value].sort(() => rnd() - 0.5) }

const optionsCode = `createAura({
  motion: 'system',          // 'system' respeta prefers-reduced-motion · 'full' · 'reduced'
  theme: {
    transition: 'reveal',    // cambio de tema: 'reveal' (círculo desde el clic) · 'fade' · 'none'
  },
})

// en caliente
useMotion().preference.value = 'reduced'
useTheme().transition.value = 'fade'`

const cssCode = `.mi-panel {
  transition:
    opacity var(--au-duration-medium) var(--au-ease-out),
    transform var(--au-duration-medium) var(--au-ease-out);
}`

const vueCode = `<!-- clases listas para <Transition> y <TransitionGroup> -->
<Transition name="au-fade">…</Transition>              <!-- fundido -->
<Transition name="au-collapse">…</Transition>          <!-- desplegar altura -->
<Transition name="au-page" mode="out-in">…</Transition> <!-- cambio de vista -->
<TransitionGroup name="au-list">…</TransitionGroup>    <!-- añadir, quitar, reordenar (FLIP) -->`
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Movimiento"
    description="El movimiento explica de dónde viene y a dónde va cada cosa. En Aura las entradas se posan (ease-out), las salidas se van rápido (ease-in), la duración crece con el tamaño de lo que se mueve y todo respeta la preferencia de movimiento reducido."
    :components="['--au-duration-*', '--au-ease-*', 'useMotion', 'motion.css']"
    :dos="['Anima transform y opacity; la altura solo en desplegables.', 'Salidas más cortas que las entradas: lo que se va no debe hacer esperar.', 'Usa los tokens: así una app entera puede ralentizarse o desactivarse a la vez.']"
    :donts="['No animes cada cambio de dato de una tabla.', 'No pases de ~400 ms en la interfaz: se percibe lento.', 'No uses rebotes en elementos grandes (diálogos, páginas): solo en controles pequeños.']"
  >
    <Example title="Preferencia de movimiento" description="Por defecto sigue al sistema operativo (prefers-reduced-motion). Prueba «Reducido»: todo cambia al instante salvo los indicadores de carga." :code="optionsCode">
      <AuSegmented v-model="motion.preference.value" :options="[{ value: 'system', label: 'Sistema', icon: 'cpu' }, { value: 'full', label: 'Completo' }, { value: 'reduced', label: 'Reducido' }]" />
      <span class="doc-muted">Ahora: {{ motion.reduced.value ? 'reducido' : 'completo' }}</span>
    </Example>

    <Example title="Duraciones" description="Pulsa reproducir: cada barra recorre la pista con su duración." column>
      <div class="mo-durations">
        <template v-for="d in durations" :key="d.token">
          <code>--au-duration-{{ d.token }}</code>
          <span class="mo-ms">{{ d.ms }} ms</span>
          <div class="mo-track"><span class="mo-dot" :data-on="playing || undefined" :style="{ transitionDuration: `${d.ms}ms` }" /></div>
          <span class="doc-muted">{{ d.use }}</span>
        </template>
      </div>
      <div><AuButton icon="play" @click="play">Reproducir</AuButton></div>
    </Example>

    <Example title="Curvas" description="Todas con la misma duración (900 ms, ralentizada para verla) para comparar solo la forma." column>
      <div class="mo-easings">
        <div v-for="e in easings" :key="e.token" class="mo-ease">
          <svg viewBox="-6 -26 112 92" class="mo-curve" aria-hidden="true">
            <line x1="0" y1="60" x2="100" y2="60" class="mo-axis" />
            <line x1="0" y1="0" x2="0" y2="60" class="mo-axis" />
            <path :d="curve(e.bez)" class="mo-path" />
          </svg>
          <div class="mo-track mo-track--sm"><span class="mo-dot" :data-on="playing || undefined" :style="{ transitionTimingFunction: `cubic-bezier(${e.bez.join(',')})`, transitionDuration: '900ms' }" /></div>
          <code>--au-{{ e.token }}</code>
          <span class="doc-muted">{{ e.use }}</span>
        </div>
      </div>
      <div><AuButton icon="play" @click="play">Reproducir</AuButton></div>
    </Example>

    <h2 class="doc__h2">Patrones</h2>
    <Example title="Capas flotantes" description="Menús, selects y tooltips entran desde su ancla con fundido y escala; salen más rápido.">
      <AuMenu label="Menú" icon="menu" :items="[{ label: 'Nuevo', icon: 'plus', shortcut: 'Ctrl+N' }, { label: 'Abrir…', icon: 'folder' }, { type: 'separator' }, { label: 'Exportar', icon: 'download', children: [{ label: 'PDF' }, { label: 'CSV' }] }]" />
      <AuSelect v-model="sel" :options="[{ value: 'eu', label: 'Europa' }, { value: 'us', label: 'EE. UU.' }, { value: 'sa', label: 'Sudamérica' }]" style="width: 160px" />
      <AuTooltip text="Aparece con un fundido corto" shortcut="Ctrl+K"><AuButton>Pasa el ratón</AuButton></AuTooltip>
    </Example>

    <Example title="Diálogos y paneles" description="El diálogo sube y se posa; el drawer se desliza desde su borde; el fondo se oscurece a la vez.">
      <AuButton color="primary" @click="dialog = true">Abrir diálogo</AuButton>
      <AuButton icon="sidebar" @click="drawer = true">Abrir drawer</AuButton>
      <AuButton icon="bell" @click="toast.success('Guardado', 'Entra con un pequeño rebote.')">Toast</AuButton>
      <AuDialog v-model="dialog" title="Entrada y salida" description="Cierra con Esc o con el botón y fíjate en la salida.">
        <p style="margin: 0">La salida dura la mitad que la entrada.</p>
        <template #footer="{ close }"><AuButton color="primary" @click="close">Cerrar</AuButton></template>
      </AuDialog>
      <AuDrawer v-model="drawer" title="Panel lateral"><p style="margin: 0">Se desliza desde la derecha.</p></AuDrawer>
    </Example>

    <Example title="Desplegables y pestañas" description="El acordeón anima su altura; el indicador de pestaña se desliza hasta la nueva." column>
      <AuTabs v-model="tab" :items="[{ label: 'Resumen', value: 'a' }, { label: 'Despliegues recientes', value: 'b' }, { label: 'Logs', value: 'c' }]">
        <template #a><p class="mo-panel">El panel nuevo entra con un fundido corto.</p></template>
        <template #b><p class="mo-panel">El subrayado viaja con ease-in-out.</p></template>
        <template #c><p class="mo-panel">Sin saltos.</p></template>
      </AuTabs>
      <AuAccordion v-model="acc" multiple :items="[{ title: 'Primera sección', value: '1' }, { title: 'Segunda sección', value: '2' }]">
        <template #1>La altura crece suavemente gracias a interpolate-size.<br>Funciona con cualquier contenido.</template>
        <template #2>Y se recoge igual de suave.</template>
      </AuAccordion>
    </Example>

    <Example title="Controles" description="Check y radio aparecen con un rebote mínimo; el switch viaja con muelle y se estira mientras lo pulsas; los botones se hunden al pulsar.">
      <AuSwitch v-model="sw">Switch</AuSwitch>
      <AuCheckbox v-model="chk" label="Checkbox" />
      <AuRadioGroup v-model="radio" horizontal :options="[{ label: 'Uno', value: 'a' }, { label: 'Dos', value: 'b' }]" />
      <AuButton color="primary">Púlsame</AuButton>
    </Example>

    <Example title="Listas" description="Añadir, quitar y reordenar con TransitionGroup: los demás elementos se desplazan en vez de saltar." :code="vueCode">
      <TransitionGroup tag="div" name="au-list" class="mo-list">
        <AuTag v-for="t in items" :key="t" removable @remove="items = items.filter((x) => x !== t)">{{ t }}</AuTag>
      </TransitionGroup>
      <AuButton size="sm" icon="plus" @click="addItem">Añadir</AuButton>
      <AuButton size="sm" icon="refresh" @click="shuffleItems">Reordenar</AuButton>
    </Example>

    <Example title="Gráficos" description="Las líneas se dibujan y las barras crecen desde la base al montarse y cada vez que cambian los datos." column>
      <div class="doc-grid-2">
        <AuBarChart :labels="['L', 'M', 'X', 'J', 'V', 'S', 'D']" :series="[{ name: 'Altas', data: bars }]" :height="180" />
        <AuLineChart :labels="['L', 'M', 'X', 'J', 'V', 'S', 'D']" :series="[{ name: 'Sesiones', data: line }]" :height="180" area />
      </div>
      <div><AuButton icon="refresh" @click="shuffleData">Nuevos datos</AuButton></div>
    </Example>

    <Example title="Cambio de tema" description="Con View Transitions: el tema nuevo se revela en un círculo que crece desde donde pulsaste, o con un fundido.">
      <AuSegmented v-model="theme.transition.value" :options="[{ value: 'reveal', label: 'Revelar' }, { value: 'fade', label: 'Fundido' }, { value: 'none', label: 'Ninguna' }]" />
      <AuButton :icon="theme.isDark.value ? 'sun' : 'moon'" @click="theme.toggle()">Cambiar tema</AuButton>
    </Example>

    <h2 class="doc__h2">En tu código</h2>
    <Example title="Tokens en CSS" :code="cssCode" column><pre class="mo-code">{{ cssCode }}</pre></Example>
    <Example title="Transiciones de Vue" :code="vueCode" column><pre class="mo-code">{{ vueCode }}</pre></Example>
  </DocPage>
</template>

<style>
.mo-durations { display: grid; grid-template-columns: max-content 56px 1fr minmax(180px, 280px); gap: 10px 16px; align-items: center; width: 100%; }
.mo-ms { font-variant-numeric: tabular-nums; color: var(--au-text-secondary); text-align: right; }
.mo-track { position: relative; height: 10px; border-radius: var(--au-radius-full); background: var(--au-bg-sunken); }
.mo-track--sm { width: 100%; }
.mo-dot { position: absolute; top: 0; left: 0; width: 10px; height: 10px; border-radius: 50%; background: var(--au-accent); transition-property: left; transition-timing-function: var(--au-ease-in-out); }
.mo-dot[data-on] { left: calc(100% - 10px); }
.mo-easings { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 16px; width: 100%; }
.mo-ease { display: flex; flex-direction: column; gap: 8px; }
.mo-curve { width: 100%; height: 90px; overflow: visible; }
.mo-axis { stroke: var(--au-border-strong); stroke-width: 1; }
.mo-path { fill: none; stroke: var(--au-accent); stroke-width: 2.5; stroke-linecap: round; }
.mo-panel { margin: 0; padding: 16px; color: var(--au-text-secondary); }
.mo-list { position: relative; display: flex; flex-wrap: wrap; gap: 6px; min-width: 260px; }
.mo-code { margin: 0; width: 100%; overflow: auto; font-size: var(--au-text-sm); line-height: 1.55; }
</style>
