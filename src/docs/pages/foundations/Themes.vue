<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuThemeProvider, AuDefaultsProvider, AuLocaleProvider, AuDatePicker, AuButton, AuTextField, AuSwitch, AuCheckbox, AuBadge, AuBanner, AuProgress, AuSegmented,
  AuSlider, AuCard, AuTabs, AuDataTable, AuFormField, AuIcon, AuSparkline, AuAvatar, useTheme, useToast, cssVar,
  type ThemeDefinition,
} from '../../../components'

const theme = useTheme()
const defaultsCode = `// main.ts: valores por defecto de las props para toda la app
createAura({
  defaults: {
    global: { rounded: 'lg' },                         // cualquier componente con la prop
    AuButton: { variant: 'tonal', color: 'primary' },
    AuTabs: { color: 'primary', sliderColor: 'primary' },
    AuSegmented: { color: 'primary' },
    AuCard: { AuButton: { variant: 'text' } },        // AuButton dentro de un AuCard
  },
})

<!-- Solo para una zona -->
<AuDefaultsProvider :defaults="{ AuButton: { variant: 'outlined', size: 'sm' } }">
  <AuButton>Outlined y pequeño sin escribirlo</AuButton>
</AuDefaultsProvider>`
const toast = useToast()
const localeDate = ref<Date | null>(new Date(2026, 11, 15))
const localeRows = [{ id: 1, name: 'Ana', city: 'Lima' }, { id: 2, name: 'Omar', city: 'Cairo' }]
const localeHeaders = [{ key: 'name', title: 'Nombre' }, { key: 'city', title: 'Ciudad' }]
const localeCode = `// main.ts: idioma de toda la app (español por defecto; incluye inglés)
const aura = createAura({ locale: { locale: 'es', messages: { fr: { noData: 'Aucune donnée' } } } })
aura.locale.current.value = 'en'   // o useLocale().current.value = 'en' en un componente

<!-- Solo una zona: textos, fechas, números y dirección (ar, he… van de derecha a izquierda) -->
<AuLocaleProvider locale="en"><AuDatePicker v-model="fecha" /></AuLocaleProvider>
<AuLocaleProvider locale="ar"><AuDataTable :headers="headers" :items="[]" /></AuLocaleProvider>`

/* ---------- editor ---------- */
const ed = reactive({
  label: 'Mi marca',
  base: 'light' as 'light' | 'dark',
  accent: '#e0115f',
  customSurfaces: false,
  canvas: '#ffffff',
  panel: '#fbf6f8',
  radius: 4,
})
watch(() => ed.base, (b) => {
  ed.canvas = b === 'dark' ? '#1c1a1f' : '#ffffff'
  ed.panel = b === 'dark' ? '#27242b' : '#fbf6f8'
})
const slug = computed(() => ed.label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mi-tema')
const definition = computed<ThemeDefinition>(() => ({
  label: ed.label,
  dark: ed.base === 'dark',
  colors: {
    accent: ed.accent,
    ...(ed.customSurfaces ? { bgCanvas: ed.canvas, bgPanel: ed.panel, bgElevated: ed.base === 'dark' ? ed.panel : ed.canvas, bgInput: ed.canvas } : {}),
  },
  variables: (ed.radius !== 4 ? { 'radius-sm': `${Math.max(0, ed.radius - 1)}px`, 'radius-md': `${ed.radius}px`, 'radius-lg': `${ed.radius * 2}px` } : {}) as Record<string, string>,
}))
watch(definition, (d) => theme.define('_preview', d), { immediate: true, deep: true })
onBeforeUnmount(() => theme.remove('_preview'))

const created = ref<string[]>([])
function applyTheme() {
  const isNew = !theme.themes.value[slug.value]
  if (!isNew && !created.value.includes(slug.value)) {
    toast.warning('Ese nombre ya existe', 'Elige otro nombre para no sobrescribir un tema de serie.')
    return
  }
  theme.define(slug.value, definition.value)
  if (isNew) created.value.push(slug.value)
  theme.change(slug.value)
  toast.success(`Tema «${ed.label}» aplicado`, 'Ya aparece en el selector de la cabecera.')
}
function removeTheme(n: string) {
  theme.remove(n)
  created.value = created.value.filter((x) => x !== n)
}
const definitionCode = computed(() => {
  const d = definition.value
  const lines = [`${JSON.stringify(slug.value)}: {`, `  label: ${JSON.stringify(d.label)},`]
  if (d.dark) lines.push('  dark: true,')
  lines.push(`  colors: ${JSON.stringify(d.colors).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ').replace(/"/g, "'")},`)
  if (Object.keys(d.variables ?? {}).length) lines.push(`  variables: ${JSON.stringify(d.variables).replace(/,/g, ', ').replace(/"/g, "'")},`)
  lines.push('},')
  return `// en createAura({ theme: { themes: { … } } })\n${lines.join('\n')}\n\n// o en tiempo de ejecución\nuseTheme().define(${JSON.stringify(slug.value).replace(/"/g, "'")}, { … })`
})

/* ---------- tabla de tokens del tema activo ---------- */
const tokenRows = computed(() => Object.entries(theme.current.value.colors).map(([key, value]) => ({ key, cssVar: cssVar(key), value })))
const previewTab = ref('a')

/* ---------- código ---------- */
// Los imports van con \n y no en líneas propias: el escáner de dependencias de Vite
// los tomaría como imports reales de este archivo.
const installCode = `import { createApp } from 'vue'\nimport { createAura } from './components'\nimport App from './App.vue'

const aura = createAura({
  theme: {
    defaultTheme: 'system',            // 'light' | 'dark' | 'system' | cualquier tema registrado
    system: { light: 'light', dark: 'dark' },
    storageKey: 'aura-theme',          // recuerda la elección (false para no guardarla)
    themes: {
      marca: {
        label: 'Mi marca',
        colors: { accent: '#7c5cff' }, // hover, pulsado, selección, foco y enlaces se derivan
        variables: { 'radius-md': '6px' },
      },
      noche: {
        dark: true,                    // hereda de «dark»
        colors: { accent: '#38bdf8', bgCanvas: '#0b1120', bgPanel: '#111a2e' },
      },
      light: { colors: { accent: '#e0115f' } }, // los de serie también se retocan
    },
  },
})

createApp(App).use(aura).mount('#app')`

const useCode = `import { useTheme } from './components'

const theme = useTheme()

theme.name.value                 // 'light' → tema aplicado ahora
theme.change('marca')            // o: theme.name.value = 'marca'
theme.change('system')           // seguir al sistema operativo
theme.toggle()                   // claro ⇄ oscuro
theme.cycle(['light', 'marca', 'noche'])
theme.isDark.value               // true / false
theme.current.value.colors.accent

// registrar temas en caliente (p. ej. la marca de un cliente que llega del API)
theme.define('cliente-42', { colors: { accent: '#ff5500' } })
theme.remove('cliente-42')`

const providerCode = `<AuThemeProvider theme="dark" with-background>
  <AuCard title="Siempre oscuro">…</AuCard>

  <AuThemeProvider theme="violeta">
    <AuButton color="primary">Violeta dentro de oscuro</AuButton>
  </AuThemeProvider>
</AuThemeProvider>`

const extendsCode = `themes: {
  marca:        { colors: { accent: '#e0115f' } },          // hereda de light
  'marca-dark': { extends: 'dark', colors: { accent: '#ff4f8b' } },
  campaña:      { extends: 'marca', variables: { 'radius-md': '10px' } }, // cadena de herencia
}`
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Temas"
    description="Aura trae un tema claro y uno oscuro, y permite definir los tuyos: se registran al instalar el plugin, se cambian en tiempo de ejecución sin recargar y se pueden anidar en cualquier parte de la página."
    :components="['createAura', 'useTheme', 'AuThemeProvider']"
    :dos="['Define solo lo que cambia: un tema hereda todo lo demás.', 'Empieza por el acento; los tonos derivados (hover, selección, foco, enlaces) se calculan solos.', 'Ofrece «Seguir al sistema» como opción por defecto.']"
    :donts="['No cambies la paleta de gráficos salvo chart-1: está validada para daltonismo.', 'No uses colores de estado (éxito, error…) como acento.', 'No leas colores con JavaScript para pintar: usa las variables CSS.']"
  >
    <Example title="Temas registrados" description="Haz clic en uno para aplicarlo a toda la aplicación. Estos son light, dark y los cuatro de ejemplo que registra esta documentación." column>
      <div class="th-gallery">
        <button v-for="n in theme.names.value" :key="n" type="button" class="th-tile" :data-active="(theme.preference.value !== 'system' && theme.name.value === n) || undefined" @click="theme.change(n)">
          <AuThemeProvider :theme="n" with-background class="th-mini">
            <span class="th-mini__side"><span /><span /><span /></span>
            <span class="th-mini__body">
              <span class="th-mini__line" />
              <span class="th-mini__line th-mini__line--short" />
              <span class="th-mini__row"><span class="th-mini__btn" /><span class="th-mini__chip" /></span>
            </span>
          </AuThemeProvider>
          <span class="th-tile__label">
            {{ theme.resolve(n).label }}
            <AuIcon v-if="theme.resolve(n).dark" name="moon" :size="12" />
            <span v-if="created.includes(n)" class="th-tile__x" role="button" aria-label="Eliminar tema" @click.stop="removeTheme(n)"><AuIcon name="close" :size="12" /></span>
          </span>
        </button>
      </div>
      <div class="doc-row">
        <AuSwitch :model-value="theme.preference.value === 'system'" @update:model-value="(v) => theme.change(v ? 'system' : theme.name.value)">Seguir al sistema</AuSwitch>
        <span class="doc-muted">Aplicado: <code>{{ theme.name.value }}</code> · preferencia: <code>{{ theme.preference.value }}</code> · {{ theme.isDark.value ? 'oscuro' : 'claro' }}</span>
      </div>
    </Example>

    <h2 class="doc__h2">Instalación</h2>
    <Example title="Registrar temas en el plugin" description="createAura() es el punto de entrada. Sin opciones ya trae light, dark y el modo sistema." :code="installCode" column>
      <pre class="th-code">{{ installCode }}</pre>
    </Example>

    <Example title="Herencia" description="Un tema sin extends hereda de light (o de dark si dark: true). Puedes encadenar temas entre sí." :code="extendsCode" column>
      <pre class="th-code">{{ extendsCode }}</pre>
    </Example>

    <h2 class="doc__h2">En tiempo de ejecución</h2>
    <Example title="useTheme()" description="Cambia, alterna, recorre o registra temas desde cualquier componente o store. La elección se guarda en localStorage." :code="useCode">
      <AuButton icon="refresh" @click="theme.toggle()">toggle()</AuButton>
      <AuButton icon="arrow-right" @click="theme.cycle()">cycle()</AuButton>
      <AuButton icon="cpu" @click="theme.change('system')">change('system')</AuButton>
      <AuButton @click="theme.change('violeta')">change('violeta')</AuButton>
      <AuButton @click="theme.change('medianoche')">change('medianoche')</AuButton>
    </Example>

    <Example title="Editor de temas" description="Crea un tema, míralo en vivo y aplícalo a toda la aplicación. El código de la definición se genera abajo." :code="definitionCode" column>
      <div class="th-editor">
        <div class="th-editor__form">
          <AuFormField label="Nombre"><AuTextField v-model="ed.label" /></AuFormField>
          <AuFormField label="Base"><AuSegmented v-model="ed.base" :options="[{ value: 'light', label: 'Claro', icon: 'sun' }, { value: 'dark', label: 'Oscuro', icon: 'moon' }]" /></AuFormField>
          <AuFormField label="Acento" hint="Hover, pulsado, selección, foco, enlaces e info se derivan de aquí.">
            <label class="th-color"><input v-model="ed.accent" type="color" aria-label="Color de acento"><AuTextField v-model="ed.accent" mono /></label>
          </AuFormField>
          <div class="th-swatches">
            <button v-for="c in ['#3574f0', '#7c5cff', '#e0115f', '#f2711c', '#1f8a5b', '#0e9aa7', '#38bdf8', '#111111']" :key="c" type="button" class="th-swatch" :style="{ background: c }" :aria-label="c" :data-active="ed.accent === c || undefined" @click="ed.accent = c" />
          </div>
          <AuSwitch v-model="ed.customSurfaces">Superficies propias</AuSwitch>
          <template v-if="ed.customSurfaces">
            <AuFormField label="Fondo de contenido"><label class="th-color"><input v-model="ed.canvas" type="color" aria-label="Fondo"><AuTextField v-model="ed.canvas" mono /></label></AuFormField>
            <AuFormField label="Fondo de paneles"><label class="th-color"><input v-model="ed.panel" type="color" aria-label="Paneles"><AuTextField v-model="ed.panel" mono /></label></AuFormField>
          </template>
          <AuFormField label="Radio de esquinas" :hint="`${ed.radius} px`"><AuSlider v-model="ed.radius" :min="0" :max="12" :step="1" /></AuFormField>
          <div class="doc-row">
            <AuButton color="primary" icon="check" @click="applyTheme">Aplicar a la app</AuButton>
            <span class="doc-muted">como <code>{{ slug }}</code></span>
          </div>
        </div>

        <AuThemeProvider theme="_preview" with-background class="th-preview">
          <div class="th-preview__bar"><span class="th-preview__logo">AU</span><strong>{{ ed.label }}</strong><span style="flex: 1" /><AuAvatar name="Ana García" :size="22" /></div>
          <div class="th-preview__body">
            <AuTabs v-model="previewTab" :items="[{ label: 'Resumen', value: 'a' }, { label: 'Actividad', value: 'b' }]" />
            <AuBanner type="info" title="Vista previa.">Así se verá tu tema.</AuBanner>
            <div class="doc-row">
              <AuButton color="primary" icon="plus">Crear</AuButton>
              <AuButton>Secundario</AuButton>
              <AuButton variant="text">Fantasma</AuButton>
            </div>
            <AuTextField placeholder="Buscar…" icon="search" />
            <div class="doc-row">
              <AuCheckbox :model-value="true" label="Activado" />
              <AuSwitch :model-value="true">Sincronizar</AuSwitch>
              <AuBadge color="primary">Nuevo</AuBadge>
              <AuBadge color="success">Activo</AuBadge>
            </div>
            <AuProgress :model-value="64" label="Progreso" show-value />
            <AuCard title="Ingresos" subtitle="7 días" padding="sm"><AuSparkline :data="[4, 6, 5, 8, 7, 9, 12]" color="var(--au-accent)" :width="220" :height="36" /></AuCard>
            <a href="#" class="th-preview__link" @click.prevent>Un enlace</a>
          </div>
        </AuThemeProvider>
      </div>
    </Example>

    <h2 class="doc__h2">Temas anidados</h2>
    <Example title="AuThemeProvider" description="Aplica otro tema solo a una zona: una barra lateral oscura en una app clara, una tarjeta de marca, una vista previa…" :code="providerCode" column>
      <AuThemeProvider theme="dark" with-background class="th-nested">
        <AuCard title="Siempre oscuro" subtitle="Independiente del tema global">
          <div class="doc-row">
            <AuButton color="primary">Primario</AuButton>
            <AuThemeProvider theme="violeta" as="span"><AuButton color="primary">Violeta dentro de oscuro</AuButton></AuThemeProvider>
            <AuThemeProvider theme="bosque" as="span"><AuButton color="primary">Bosque</AuButton></AuThemeProvider>
          </div>
        </AuCard>
      </AuThemeProvider>
    </Example>

    <Example title="Valores por defecto (defaults)" description="Fija en createAura({ defaults }) el aspecto de cada componente para toda la app, o solo en una zona con AuDefaultsProvider. Prioridad: lo que escribes en la plantilla › el componente (el más cercano) › global › el valor de fábrica. Las props se autocompletan." :code="defaultsCode" column>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center">
        <AuButton>Sin defaults</AuButton>
        <AuDefaultsProvider :defaults="{ AuButton: { variant: 'tonal', color: 'primary' }, AuSegmented: { color: 'primary' } }">
          <AuButton>tonal + primary</AuButton>
          <AuButton variant="outlined">La plantilla gana</AuButton>
          <AuSegmented :model-value="'a'" :options="[{ label: 'Día', value: 'a' }, { label: 'Semana', value: 'b' }]" />
        </AuDefaultsProvider>
        <AuDefaultsProvider :defaults="{ AuCard: { AuButton: { variant: 'text', color: 'success' } } }">
          <AuCard title="Dentro de AuCard"><AuButton>text + success</AuButton></AuCard>
        </AuDefaultsProvider>
      </div>
    </Example>

    <h2 class="doc__h2">Referencia de colores</h2>
    <Example title="Claves de colors" :description="`Valores del tema aplicado (${theme.current.value.label}). Cualquier clave se puede fijar en colors; el resto de variables (radios, espaciado, tipografía) van en variables.`" column>
      <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'key', title: 'Clave', mono: true, width: '28%' }, { key: 'cssVar', title: 'Variable CSS', mono: true, width: '32%' }, { key: 'value', title: 'Valor' }]" :items="tokenRows" item-value="key" density="compact" fixed-header height="420px">
        <template #item.value="{ item }"><span class="th-val"><span class="th-val__sw" :style="{ background: item.key.startsWith('shadow') ? 'var(--au-bg-elevated)' : item.value, boxShadow: item.key.startsWith('shadow') ? item.value : undefined }" /><code>{{ item.value }}</code></span></template>
      </AuDataTable>
    </Example>
    <Example title="Idioma (locale)" description="createAura({ locale }) fija el idioma de los textos de los componentes, las fechas y los números; AuLocaleProvider lo cambia solo en una zona. En árabe o hebreo además pasa a derecha-izquierda." :code="localeCode" column>
      <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start">
        <AuLocaleProvider locale="en"><AuDatePicker v-model="localeDate" :border="true" /></AuLocaleProvider>
        <AuLocaleProvider locale="fr"><AuDatePicker v-model="localeDate" :border="true" /></AuLocaleProvider>
      </div>
      <div style="display: flex; gap: 16px; flex-wrap: wrap">
        <AuLocaleProvider locale="en" style="flex: 1"><AuDataTable :headers="localeHeaders" :items="[]" style="min-width: 260px" /></AuLocaleProvider>
        <AuLocaleProvider locale="ar" :messages="{ ar: { noData: 'لا توجد بيانات', rowsPerPage: 'صفوف لكل صفحة', all: 'الكل', pageRange: '{0}–{1} من {2}' } }"><AuDataTable :headers="localeHeaders" :items="localeRows" style="min-width: 260px" /></AuLocaleProvider>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.th-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; width: 100%; align-items: start; align-content: start; }
.th-tile { display: flex; flex-direction: column; gap: 6px; padding: 6px; border: 2px solid transparent; border-radius: var(--au-radius-lg); background: none; color: var(--au-text); font: inherit; cursor: pointer; text-align: left; }
.th-tile:hover { background: var(--au-bg-hover); }
.th-tile[data-active] { border-color: var(--au-accent); }
.th-tile__label { display: flex; align-items: center; gap: 6px; padding: 0 2px; }
.th-tile__x { margin-left: auto; display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: var(--au-radius-sm); color: var(--au-text-secondary); }
.th-tile__x:hover { background: var(--au-bg-pressed); color: var(--au-text); }
.th-mini { display: grid; grid-template-columns: 34px 1fr; height: 84px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-md); overflow: hidden; }
.th-mini__side { display: flex; flex-direction: column; gap: 5px; padding: 8px 6px; background: var(--au-bg-panel); border-right: 1px solid var(--au-border); }
.th-mini__side span { height: 5px; border-radius: 2px; background: var(--au-bg-hover); }
.th-mini__side span:first-child { background: var(--au-bg-selected); }
.th-mini__body { display: flex; flex-direction: column; gap: 6px; padding: 10px; }
.th-mini__line { height: 6px; width: 80%; border-radius: 2px; background: var(--au-text); opacity: 0.8; }
.th-mini__line--short { width: 50%; background: var(--au-text-secondary); }
.th-mini__row { display: flex; gap: 6px; margin-top: auto; }
.th-mini__btn { width: 34px; height: 12px; border-radius: var(--au-radius-sm); background: var(--au-accent); }
.th-mini__chip { width: 22px; height: 12px; border-radius: var(--au-radius-sm); background: var(--au-success-bg); border: 1px solid var(--au-success-border); }
.th-code { margin: 0; width: 100%; overflow: auto; font-size: var(--au-text-sm); line-height: 1.55; }
.th-editor { display: grid; grid-template-columns: minmax(260px, 340px) 1fr; gap: 24px; width: 100%; align-items: start; }
@media (max-width: 900px) { .th-editor { grid-template-columns: 1fr; } }
.th-editor__form { display: flex; flex-direction: column; gap: 14px; }
.th-color { display: flex; align-items: center; gap: 8px; }
.th-color input[type='color'] { flex: none; width: 32px; height: 28px; padding: 0; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-md); background: none; cursor: pointer; }
.th-color input[type='color']::-webkit-color-swatch-wrapper { padding: 2px; }
.th-color input[type='color']::-webkit-color-swatch { border: 0; border-radius: 2px; }
.th-color .au-textfield, .th-color > :last-child { flex: 1; }
.th-swatches { display: flex; flex-wrap: wrap; gap: 6px; margin-top: -6px; }
.th-swatch { width: 22px; height: 22px; padding: 0; border: 2px solid var(--au-bg-canvas); border-radius: 50%; outline: 1px solid var(--au-border-strong); cursor: pointer; }
.th-swatch[data-active] { outline: 2px solid var(--au-text); }
.th-preview { border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); overflow: hidden; }
.th-preview__bar { display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px; background: var(--au-bg-panel); border-bottom: 1px solid var(--au-border); }
.th-preview__logo { display: grid; place-items: center; width: 22px; height: 22px; border-radius: var(--au-radius-md); background: var(--au-accent); color: var(--au-on-accent); font-size: 9px; font-weight: 700; }
.th-preview__body { display: flex; flex-direction: column; gap: 14px; padding: 16px; }
.th-preview__link { color: var(--au-text-link); }
.th-nested { padding: 16px; border-radius: var(--au-radius-lg); }
.th-val { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.th-val__sw { flex: none; width: 14px; height: 14px; border-radius: 3px; border: 1px solid var(--au-border-strong); }
.th-val code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--au-text-xs); }
</style>
