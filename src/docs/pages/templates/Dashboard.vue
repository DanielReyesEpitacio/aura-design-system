<script setup lang="ts">
import { computed, ref } from 'vue'
import AppShell from './AppShell.vue'
import {
  AuPageHeader, AuButton, AuSegmented, AuStat, AuCard, AuLineChart, AuBarChart, AuDonut, AuDataTable, AuBadge,
  AuSparkline, AuAvatar, AuIcon, AuMenu, AuBanner, AuProgress, AuSelect, useToast,
} from '../../../components'
import { months, revenue, signupsByChannel, plans, services, activity, orders, eur, keur } from '../../mock'

const toast = useToast()
const period = ref<'3m' | '6m' | '12m'>('12m')
const region = ref('all')
const showIncident = ref(true)
const n = computed(() => ({ '3m': 3, '6m': 6, '12m': 12 })[period.value])
const lineLabels = computed(() => months.slice(-n.value))
const lineSeries = computed(() => [
  { name: 'Este año', data: revenue.actual.slice(-n.value) },
  { name: 'Año anterior', data: revenue.previous.slice(-n.value) },
])
const total = computed(() => revenue.actual.slice(-n.value).reduce((a, b) => a + b, 0))
const prevTotal = computed(() => revenue.previous.slice(-n.value).reduce((a, b) => a + b, 0))
const growth = computed(() => Math.round(((total.value - prevTotal.value) / prevTotal.value) * 1000) / 10)
const svc = computed(() => (region.value === 'all' ? services : services.filter((s) => s.region === region.value)))
const orderColor = (s: string) => ({ Pagado: 'success', Pendiente: 'warning', Reembolsado: 'neutral', Fallido: 'error' } as const)[s as 'Pagado']

function exportCsv() {
  toast.success('Informe exportado', `ingresos-${period.value}.csv`)
}
</script>

<template>
  <AppShell title="Dashboard">
    <div class="dash">
      <AuPageHeader title="Resumen" description="Ingresos, uso y salud de la plataforma.">
        <template #actions>
          <AuSegmented v-model="period" :options="[{ value: '3m', label: '3 meses' }, { value: '6m', label: '6 meses' }, { value: '12m', label: '12 meses' }]" />
          <AuButton icon="download" @click="exportCsv">Exportar</AuButton>
          <AuButton color="primary" icon="plus">Nuevo informe</AuButton>
        </template>
      </AuPageHeader>

      <AuBanner v-if="showIncident" type="warning" title="Incidencia activa:" dismissible @dismiss="showIncident = false">
        Latencia elevada en Pagos (us-east) desde las 09:42.
        <template #actions><a>Ver incidencia #482</a></template>
      </AuBanner>

      <div class="dash__kpis">
        <AuStat label="Ingresos del periodo" :value="eur(total)" :delta="growth" delta-label="vs. año anterior" :trend="lineSeries[0]!.data" icon="chart" />
        <AuStat label="Clientes" value="5.110" :delta="4.1" delta-label="vs. mes anterior" :trend="[40, 42, 41, 45, 47, 46, 51]" icon="users" />
        <AuStat label="Tasa de abandono" value="2,3 %" :delta="-0.4" inverse delta-label="vs. mes anterior" :trend="[3.1, 2.9, 2.8, 2.7, 2.6, 2.4, 2.3]" icon="trend-down" />
        <AuStat label="Tiempo de respuesta" value="112 ms" :delta="6.2" inverse delta-label="p95, 24 h" :trend="[100, 98, 104, 101, 108, 110, 112]" icon="clock" />
      </div>

      <div class="dash__row dash__row--main">
        <AuCard title="Ingresos" :subtitle="`Últimos ${n} meses`">
          <template #actions><AuMenu icon="more" placement="bottom span-left" :items="[{ label: 'Ver detalle', icon: 'eye' }, { label: 'Descargar CSV', icon: 'download', onSelect: exportCsv }]" /></template>
          <AuLineChart :labels="lineLabels" :series="lineSeries" :format="keur" area :height="260" />
        </AuCard>
        <AuCard title="Clientes por plan">
          <AuDonut :data="plans" center-label="Clientes" />
        </AuCard>
      </div>

      <div class="dash__row">
        <AuCard title="Altas por canal" subtitle="Última semana">
          <AuBarChart v-bind="signupsByChannel" stacked :height="220" />
        </AuCard>
        <AuCard title="Cuotas">
          <div class="dash__quotas">
            <AuProgress :model-value="72" label="Almacenamiento · 36 de 50 GB" show-value color="warning" />
            <AuProgress :model-value="41" label="Llamadas a la API · 410 k de 1 M" show-value />
            <AuProgress :model-value="93" label="Asientos · 28 de 30" show-value color="error" />
            <AuProgress :model-value="18" label="Minutos de build · 540 de 3.000" show-value />
          </div>
          <template #footer><AuButton size="sm">Ampliar plan</AuButton></template>
        </AuCard>
      </div>

      <div class="dash__row dash__row--main">
        <AuCard title="Servicios" padding="none">
          <template #actions>
            <AuSelect v-model="region" flat :options="[{ value: 'all', label: 'Todas las regiones' }, { value: 'eu-west', label: 'eu-west' }, { value: 'us-east', label: 'us-east' }]" />
          </template>
          <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'name', title: 'Servicio' }, { key: 'region', title: 'Región', mono: true, width: '16%' }, { key: 'trend', title: 'Latencia (7 d)', width: '24%' }, { key: 'latency', title: 'p95', align: 'end', width: '13%' }, { key: 'uptime', title: 'Disponib.', align: 'end', width: '13%' }]" :items="svc" item-value="name" class="dash__flush">
            <template #item.name="{ item }"><span class="dash__svc"><span class="dash__dot" :data-s="item.status" />{{ item.name }}</span></template>
            <template #item.trend="{ item }"><AuSparkline :data="item.trend" :color="item.status === 'ok' ? 'var(--au-chart-1)' : 'var(--au-error)'" :width="110" :height="20" /></template>
            <template #item.latency="{ value }">{{ value ? `${value} ms` : '—' }}</template>
            <template #item.uptime="{ value }">{{ value.toLocaleString('es') }} %</template>
          </AuDataTable>
        </AuCard>
        <AuCard title="Actividad">
          <ul class="dash__feed">
            <li v-for="(a, i) in activity" :key="i">
              <span class="dash__feed-icon"><AuIcon :name="a.icon" :size="14" /></span>
              <div><strong>{{ a.who }}</strong> {{ a.what }} <code>{{ a.target }}</code><span>{{ a.when }}</span></div>
            </li>
          </ul>
        </AuCard>
      </div>

      <AuCard title="Últimos pedidos" padding="none">
        <template #actions><AuButton size="sm" variant="text" icon="arrow-right">Ver todos</AuButton></template>
        <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'id', title: 'Pedido', mono: true, width: '14%' }, { key: 'customer', title: 'Cliente' }, { key: 'date', title: 'Fecha', width: '16%' }, { key: 'status', title: 'Estado', width: '14%' }, { key: 'total', title: 'Total', align: 'end', format: eur, sortable: true, width: '14%' }]" :items="orders" density="compact" class="dash__flush">
          <template #item.customer="{ value }"><span class="dash__svc"><AuAvatar :name="value" :size="20" />{{ value }}</span></template>
          <template #item.status="{ value }"><AuBadge :color="orderColor(value)">{{ value }}</AuBadge></template>
        </AuDataTable>
      </AuCard>
    </div>
  </AppShell>
</template>

<style>
.dash { display: flex; flex-direction: column; gap: 16px; padding: 20px 24px 40px; max-width: 1440px; margin: 0 auto; }
.dash__kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.dash__kpis > .au-stat { background: var(--au-bg-panel); border: 1px solid var(--au-border); border-radius: var(--au-radius-lg); }
.dash__row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.dash__row--main { grid-template-columns: 2fr 1fr; }
@media (max-width: 1100px) { .dash__row, .dash__row--main { grid-template-columns: 1fr; } }
.dash__quotas { display: flex; flex-direction: column; gap: 16px; }
.dash__svc { display: inline-flex; align-items: center; gap: 8px; }
.dash__dot { width: 8px; height: 8px; border-radius: 50%; background: var(--au-success); }
.dash__dot[data-s='warning'] { background: var(--au-warning); }
.dash__dot[data-s='down'] { background: var(--au-error); }
.dash__feed { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.dash__feed li { display: flex; gap: 10px; line-height: 1.45; }
.dash__feed li span:last-child { display: block; color: var(--au-text-secondary); font-size: var(--au-text-xs); }
.dash__feed-icon { display: grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--au-bg-hover); color: var(--au-text-secondary); }
.dash__feed code { font-size: var(--au-text-sm); }
</style>
