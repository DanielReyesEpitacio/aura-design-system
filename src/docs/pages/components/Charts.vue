<script setup lang="ts">
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuStat, AuLineChart, AuBarChart, AuDonut, AuSparkline, AuCard } from '../../../components'
import { ref } from 'vue'
import { months, revenue, signupsByChannel, plans, keur } from '../../mock'

const codeLine = `<AuLineChart
  :labels="['Ene', 'Feb', …]"
  :series="[
    { name: 'Este año', data: [42000, 48000, …] },
    { name: 'Año anterior', data: [38000, 40000, …] },
  ]"
  :format="(v) => \`\${v / 1000} k€\`"
  area
/>`
const codeStat = `<AuStat label="Ingresos" value="94.200 €" :delta="12.4"
  delta-label="vs. mes anterior" :trend="[…]" icon="chart" />
<AuStat label="Tasa de error" value="0,8 %" :delta="0.3" inverse />`
const hiddenSlices = ref<number[]>([])
const traffic = [
  { label: 'Orgánico', value: 4200 },
  { label: 'Directo', value: 2600 },
  { label: 'Referidos', value: 1300 },
  { label: 'Pago', value: 900, color: 'warning' },
]
</script>

<template>
  <DocPage
    category="Componentes"
    title="Gráficos y KPI"
    description="Visualización ligera en SVG sin dependencias. Paleta categórica validada para daltonismo, un único eje, leyenda con dos o más series, tooltip con valores exactos y conmutador a vista de tabla en cada gráfico."
    :components="['AuStat', 'AuLineChart', 'AuBarChart', 'AuDonut', 'AuSparkline']"
    :dos="['Líneas para evolución en el tiempo; barras para comparar categorías.', 'Un KPI (número grande) cuando lo importante es un solo valor.', 'Indica si subir es bueno o malo (inverse en errores y latencia).']"
    :donts="['No uses dos ejes Y en un mismo gráfico: haz dos gráficos.', 'No uses donut con más de 6 partes ni para comparar valores parecidos.', 'No colorees por rango: el color sigue a la serie.']"
  >
    <Example title="Indicadores (KPI)" description="Valor, variación coloreada según si es buena o mala, y mini tendencia." :code="codeStat" panel>
      <div class="ch-kpis">
        <AuStat label="Ingresos" value="94.200 €" :delta="12.4" delta-label="vs. mes anterior" :trend="revenue.actual" icon="chart" />
        <AuStat label="Usuarios activos" value="5.110" :delta="4.1" delta-label="vs. semana anterior" :trend="[40, 42, 41, 45, 47, 46, 51]" icon="users" />
        <AuStat label="Tasa de error" value="0,8 %" :delta="0.3" inverse delta-label="vs. ayer" :trend="[0.4, 0.5, 0.45, 0.6, 0.7, 0.75, 0.8]" icon="warning" />
        <AuStat label="Tiempo de respuesta" value="112 ms" :delta="-8.2" inverse delta-label="p95, 24 h" :trend="[140, 132, 128, 120, 118, 115, 112]" icon="clock" />
      </div>
    </Example>

    <Example title="Líneas" description="Pasa el ratón para ver el cursor guía con los valores de todas las series en ese punto." :code="codeLine" column>
      <AuLineChart :labels="months" :series="[{ name: 'Este año', data: revenue.actual }, { name: 'Año anterior', data: revenue.previous }]" :format="keur" area />
    </Example>

    <Example title="Barras agrupadas y apiladas" description="Agrupadas para comparar series; apiladas cuando importa el total." column>
      <div class="doc-grid-2">
        <AuCard title="Altas por canal" subtitle="Última semana"><AuBarChart v-bind="signupsByChannel" :height="200" /></AuCard>
        <AuCard title="Altas totales" subtitle="Apiladas por canal"><AuBarChart v-bind="signupsByChannel" stacked :height="200" /></AuCard>
      </div>
    </Example>

    <Example title="Una sola serie" description="Sin leyenda: el título ya dice qué es." column>
      <AuCard title="Ingresos mensuales"><AuBarChart :labels="months" :series="[{ name: 'Ingresos', data: revenue.actual }]" :format="keur" :height="180" /></AuCard>
    </Example>

    <Example title="Proporciones" description="Donut con leyenda de valores y porcentajes; resalta al pasar por la leyenda o el arco.">
      <AuCard title="Clientes por plan" style="width: 100%; max-width: 480px"><AuDonut :data="plans" center-label="Clientes" /></AuCard>
    </Example>

    <Example title="Tarta, hueco y esquinas" description="inner-cut fija el hueco en % (0 = tarta), gap separa porciones, rounded redondea esquinas y legend cambia de sitio. Pulsa la leyenda para ocultar una porción (v-model:hidden). color por porción o palette.">
      <AuDonut :data="traffic" inner-cut="0" legend="bottom" :gap="3" :size="150" title="Tarta" />
      <AuDonut :data="traffic" inner-cut="70" :gap="4" :rounded="4" legend="bottom" :size="150" title="Anillo redondeado" center-label="Visitas" />
      <AuDonut v-model:hidden="hiddenSlices" :data="traffic" :palette="['#6366f1', '#22c55e', '#06b6d4', '#f43f5e']" :thickness="26" :size="150" title="Paleta propia" center-label="Visitas" />
    </Example>

    <Example title="Minigráficos" description="Tendencia sin ejes para tablas y tarjetas.">
      <AuSparkline :data="[3, 5, 4, 6, 8, 7, 9, 11]" />
      <AuSparkline :data="[11, 9, 10, 7, 6, 5, 4, 2]" color="var(--au-error)" />
      <AuSparkline :data="[5, 5, 6, 5, 6, 6, 5, 6]" color="var(--au-chart-3)" :area="false" :width="140" />
    </Example>
  </DocPage>
</template>

<style>
.ch-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; width: 100%; }
</style>
