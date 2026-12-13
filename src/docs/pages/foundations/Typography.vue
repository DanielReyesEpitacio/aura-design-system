<script setup lang="ts">
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'

const scale = [
  ['Título de página', '28px · 600', '28px', 600, 'Sólo una vez por pantalla.'],
  ['--au-text-2xl', '26px · 600', 'var(--au-text-2xl)', 600, 'Cifras destacadas, encabezados de marketing interno.'],
  ['--au-text-xl', '20px · 600', 'var(--au-text-xl)', 600, 'Título de página en plantillas (AuPageHeader).'],
  ['--au-text-lg', '15px · 600', 'var(--au-text-lg)', 600, 'Títulos de sección y de diálogos grandes.'],
  ['--au-text-md', '13px · 400', 'var(--au-text-md)', 400, 'Texto base de la interfaz: controles, tablas, párrafos.'],
  ['--au-text-sm', '12px · 400', 'var(--au-text-sm)', 400, 'Metadatos, ayudas, cabeceras de tabla, barras de estado.'],
  ['--au-text-xs', '11px · 500', 'var(--au-text-xs)', 500, 'Etiquetas de sección en mayúsculas, badges, ejes.'],
] as const
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Tipografía"
    description="Inter para la interfaz y JetBrains Mono para código, identificadores y valores técnicos. Escala corta y compacta: 13px es el tamaño de trabajo."
    :dos="['Usa cifras tabulares (font-variant-numeric: tabular-nums) en tablas y KPI.', 'Usa mono para IDs, rutas, hashes, puertos y fragmentos de código.', 'Jerarquiza con peso y color antes que con tamaño.']"
    :donts="['No bajes de 11px.', 'No uses mayúsculas sostenidas salvo en etiquetas cortas de sección.', 'No mezcles más de dos pesos en un mismo bloque.']"
  >
    <Example title="Escala" column>
      <div v-for="[name, spec, size, weight, use] in scale" :key="name" class="ty-row">
        <div class="ty-row__meta"><code>{{ name }}</code><span>{{ spec }}</span></div>
        <div class="ty-row__sample" :style="{ fontSize: size, fontWeight: weight }">Panel de control de servicios</div>
        <div class="ty-row__use">{{ use }}</div>
      </div>
    </Example>

    <Example title="Familias" description="Ambas fuentes son variables y se sirven localmente con @fontsource (licencia OFL).">
      <div class="doc-grid-2">
        <div class="ty-family">
          <span class="ty-family__name">Inter Variable</span>
          <span class="ty-family__sample">Aa Bb Cc 0123456789</span>
          <span class="doc-muted">--au-font-sans</span>
        </div>
        <div class="ty-family">
          <span class="ty-family__name">JetBrains Mono Variable</span>
          <span class="ty-family__sample" style="font-family: var(--au-font-mono)">{ id: 0x1F } =&gt; ok</span>
          <span class="doc-muted">--au-font-mono</span>
        </div>
      </div>
    </Example>

    <Example title="En contexto" description="Ejemplo de jerarquía real en un panel de detalle.">
      <div class="ty-context">
        <span class="ty-context__eyebrow">Servicio</span>
        <h2>API pública</h2>
        <p>Gestiona las peticiones externas y aplica límites por cliente. Última versión desplegada hace 4 minutos.</p>
        <dl>
          <dt>Endpoint</dt><dd><code>https://api.ejemplo.com/v2</code></dd>
          <dt>Latencia p95</dt><dd class="ty-num">112 ms</dd>
          <dt>Disponibilidad</dt><dd class="ty-num">99,98 %</dd>
        </dl>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.ty-row { display: grid; grid-template-columns: 160px 1fr 260px; align-items: baseline; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--au-border); }
.ty-row:last-child { border-bottom: 0; }
.ty-row__meta { display: flex; flex-direction: column; gap: 2px; }
.ty-row__meta code { background: none !important; padding: 0 !important; }
.ty-row__meta span, .ty-row__use { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.ty-row__sample { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ty-family { display: flex; flex-direction: column; gap: 6px; padding: 16px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.ty-family__name { font-weight: var(--au-weight-semibold); }
.ty-family__sample { font-size: 28px; letter-spacing: -0.01em; }
.ty-context { max-width: 460px; }
.ty-context__eyebrow { font-size: var(--au-text-xs); font-weight: 600; color: var(--au-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
.ty-context h2 { margin: 2px 0 6px; font-size: var(--au-text-lg); font-weight: 600; }
.ty-context p { margin: 0 0 12px; color: var(--au-text-secondary); }
.ty-context dl { display: grid; grid-template-columns: 120px 1fr; gap: 6px 12px; margin: 0; }
.ty-context dt { color: var(--au-text-secondary); }
.ty-context dd { margin: 0; }
.ty-num { font-variant-numeric: tabular-nums; }
@media (max-width: 760px) { .ty-row { grid-template-columns: 1fr; gap: 4px; } }
</style>
