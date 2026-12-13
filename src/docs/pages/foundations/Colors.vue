<script setup lang="ts">
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuBanner, AuBadge } from '../../../components'

const groups = [
  { title: 'Superficies', note: 'De la más baja a la más alta. El lienzo es el área de trabajo; el panel, la estructura que lo rodea.', tokens: [
    ['bg-canvas', 'Lienzo — contenido principal, editor, tablas'], ['bg-panel', 'Panel — barras, sidebars, cabeceras de tabla'], ['bg-elevated', 'Elevada — popups, menús, diálogos'], ['bg-sunken', 'Hundida — pistas, código en línea'], ['bg-input', 'Fondo de campos'],
  ] },
  { title: 'Interacción', note: 'Estados de filas, botones de variante text y elementos de lista.', tokens: [
    ['bg-hover', 'Hover'], ['bg-pressed', 'Pulsado / activo'], ['bg-selected', 'Selección con foco'], ['bg-selected-inactive', 'Selección sin foco'], ['accent', 'Acento — acción principal y foco'], ['accent-subtle', 'Acento suave — fondos informativos'],
  ] },
  { title: 'Texto e iconos', note: 'Nunca uses el color de una serie o un estado como color de texto de párrafo.', tokens: [
    ['text', 'Texto principal'], ['text-secondary', 'Texto secundario, metadatos, ejes'], ['text-disabled', 'Deshabilitado, placeholder'], ['text-link', 'Enlaces'], ['icon', 'Iconos neutros'],
  ] },
  { title: 'Bordes', note: 'Los bordes de control son más fuertes que los separadores de contenido.', tokens: [
    ['border', 'Separador sutil (filas)'], ['border-strong', 'Separador de secciones y tarjetas'], ['border-control', 'Borde de campos y botones'], ['border-control-hover', 'Borde de control en hover'],
  ] },
]
const status = ['info', 'success', 'warning', 'error'] as const
const statusName = { info: 'Información', success: 'Éxito', warning: 'Advertencia', error: 'Error' }
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Color"
    description="Paleta de neutros fríos con un único acento azul. Cada color es una variable CSS con valor propio en el tema claro y en el oscuro; cambia el tema y los componentes se adaptan solos."
    :dos="['Usa tokens semánticos (--au-bg-panel), nunca hex sueltos.', 'Reserva el acento para lo que el usuario debe hacer o mirar primero.', 'Acompaña los colores de estado con icono y texto.']"
    :donts="['No uses los colores de estado como decoración ni como “serie 4” de un gráfico.', 'No inventes grises intermedios: elige el token de superficie más cercano.', 'No pongas texto sobre colores de gráfico; el texto usa tokens de texto.']"
  >
    <section v-for="g in groups" :key="g.title" class="doc-stack">
      <h2 class="doc__h2">{{ g.title }}</h2>
      <p class="doc-muted" style="margin: 0">{{ g.note }}</p>
      <div class="sw-grid">
        <div v-for="[t, label] in g.tokens" :key="t" class="sw">
          <span class="sw__chip" :style="{ background: `var(--au-${t})` }" />
          <div class="sw__text">
            <code>--au-{{ t }}</code>
            <span>{{ label }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="doc-stack">
      <h2 class="doc__h2">Estados</h2>
      <p class="doc-muted" style="margin: 0">Cada estado tiene tres tokens: color (<code>--au-success</code>), fondo (<code>-bg</code>) y borde (<code>-border</code>).</p>
      <div class="doc-grid-2">
        <AuBanner v-for="s in status" :key="s" :type="s" :title="statusName[s]">
          <code>--au-{{ s }}</code> · <code>-bg</code> · <code>-border</code>
        </AuBanner>
      </div>
    </section>

    <Example title="Paleta categórica para gráficos" description="Seis tonos en orden fijo, validados para daltonismo (separación ΔE ≥ 8 entre vecinos en protanopia, deuteranopia y tritanopia) en ambos temas. El color sigue a la entidad: si un filtro oculta una serie, las demás no se repintan.">
      <div class="chart-pal">
        <div v-for="i in 6" :key="i" class="chart-pal__item">
          <span :style="{ background: `var(--au-chart-${i})` }" />
          <code>--au-chart-{{ i }}</code>
        </div>
      </div>
      <AuBadge color="warning">Los tonos 2–5 no llegan a 3:1 sobre blanco: los gráficos siempre llevan leyenda, tooltip con valores y vista de tabla.</AuBadge>
    </Example>
  </DocPage>
</template>

<style>
.sw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 8px; }
.sw { display: flex; align-items: center; gap: 12px; padding: 8px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.sw__chip { flex: none; width: 40px; height: 40px; border-radius: var(--au-radius-md); box-shadow: inset 0 0 0 1px rgb(127 127 127 / 0.25); }
.sw__text { display: flex; flex-direction: column; min-width: 0; }
.sw__text code { background: none !important; padding: 0 !important; font-size: var(--au-text-sm) !important; }
.sw__text span { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.chart-pal { display: flex; flex-wrap: wrap; gap: 12px; width: 100%; }
.chart-pal__item { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 100px; }
.chart-pal__item span { height: 48px; border-radius: var(--au-radius-md); }
.chart-pal__item code { font-size: var(--au-text-xs) !important; }
</style>
