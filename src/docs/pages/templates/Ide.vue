<script setup lang="ts">
import { ref } from 'vue'
import {
  AuButton, AuCheckbox, AuSwitch, AuRadioGroup, AuTextField, AuSelect, AuTabs,
  AuTooltip, AuDialog, AuBanner, AuBadge, AuIcon,
} from '../../../components'
import ProjectTree from './IdeProjectTree.vue'
import { useTheme } from '../../../components'
const { name: theme, isDark } = useTheme()


/* ---- barra superior ---- */
const project = ref('aura-ui')
const branch = ref('main')
const runConfig = ref('dev')
const running = ref(false)

/* ---- pestañas del editor ---- */
const tab = ref('components')
const tabs = ref([
  { label: 'Componentes', value: 'components', icon: 'structure' as const, closable: true },
  { label: 'Tokens', value: 'tokens', icon: 'settings' as const, closable: true },
  { label: 'AuButton.vue', value: 'code', icon: 'file' as const, closable: true, modified: true },
])
function closeTab(v: string) {
  tabs.value = tabs.value.filter((t) => t.value !== v)
  if (tab.value === v) tab.value = tabs.value[0]?.value
}

/* ---- estado de la galería ---- */
const name = ref('mi-proyecto')
const port = ref('80a')
const portRules = [(v: unknown) => /^\d+$/.test(String(v)) || 'El puerto debe ser numérico']
const autoImport = ref(true)
const optimize = ref(false)
const mixed = ref(false)
const formatOnSave = ref(true)
const powerSave = ref(false)
const lineSep = ref('lf')
const sdk = ref('node22')
const showBanner = ref(true)
const dialog = ref(false)
const confirmDelete = ref(false)

const swatches = [
  ['Lienzo', '--au-bg-canvas'], ['Panel', '--au-bg-panel'], ['Hover', '--au-bg-hover'],
  ['Selección', '--au-bg-selected'], ['Borde control', '--au-border-control'], ['Acento', '--au-accent'],
  ['Éxito', '--au-success'], ['Advertencia', '--au-warning'], ['Peligro', '--au-error'],
  ['Texto', '--au-text'], ['Texto secundario', '--au-text-secondary'], ['Deshabilitado', '--au-text-disabled'],
]
const typeScale = [
  ['2xl · 26', '--au-text-2xl', 600], ['xl · 20', '--au-text-xl', 600], ['lg · 15', '--au-text-lg', 600],
  ['md · 13 (base)', '--au-text-md', 400], ['sm · 12', '--au-text-sm', 400], ['xs · 11', '--au-text-xs', 500],
] as const
</script>

<template>
  <div class="ide">
    <!-- ====== Barra principal ====== -->
    <header class="ide__toolbar">
      <div class="ide__brand" aria-hidden="true">AU</div>
      <AuSelect
        v-model="project"
        flat
        :options="[
          { label: 'aura-ui', value: 'aura-ui', icon: 'folder' },
          { label: 'web-app', value: 'front', icon: 'folder' },
          { label: 'api-server', value: 'api', icon: 'folder' },
        ]"
      />
      <AuSelect
        v-model="branch"
        flat
        :options="[
          { label: 'main', value: 'main', icon: 'branch' },
          { label: 'feature/tokens', value: 'tokens', icon: 'branch' },
        ]"
      />
      <div class="ide__spacer" />
      <AuSelect
        v-model="runConfig"
        flat
        :options="[
          { label: 'dev', value: 'dev', icon: 'terminal', hint: 'npm' },
          { label: 'build', value: 'build', icon: 'terminal', hint: 'npm' },
          { label: 'test', value: 'test', icon: 'terminal', hint: 'vitest' },
        ]"
      />
      <AuTooltip text="Ejecutar" shortcut="Mayús+F10">
        <AuButton variant="text" icon-only :icon="running ? 'stop' : 'play'" :aria-label="running ? 'Detener' : 'Ejecutar'"
          :class="running ? 'ide__stop' : 'ide__run'" @click="running = !running" />
      </AuTooltip>
      <AuTooltip text="Depurar" shortcut="Mayús+F9">
        <AuButton variant="text" icon-only icon="bug" aria-label="Depurar" />
      </AuTooltip>
      <span class="ide__sep" />
      <AuTooltip text="Buscar en todas partes" shortcut="Mayús dos veces">
        <AuButton variant="text" icon-only icon="search" aria-label="Buscar" />
      </AuTooltip>
      <AuTooltip :text="isDark ? 'Tema claro' : 'Tema oscuro'">
        <AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema"
          @click="theme = isDark ? 'light' : 'dark'" />
      </AuTooltip>
      <AuTooltip text="Ajustes" shortcut="Ctrl+Alt+S">
        <AuButton variant="text" icon-only icon="settings" aria-label="Ajustes" @click="dialog = true" />
      </AuTooltip>
    </header>

    <div class="ide__main">
      <!-- ====== Franja de ventanas de herramientas ====== -->
      <nav class="ide__stripe" aria-label="Ventanas de herramientas">
        <AuTooltip text="Proyecto" shortcut="Alt+1" placement="right">
          <AuButton variant="text" icon-only icon="folder" selected aria-label="Proyecto" />
        </AuTooltip>
        <AuTooltip text="Commit" shortcut="Alt+0" placement="right">
          <AuButton variant="text" icon-only icon="commit" aria-label="Commit" />
        </AuTooltip>
        <AuTooltip text="Estructura" shortcut="Alt+7" placement="right">
          <AuButton variant="text" icon-only icon="structure" aria-label="Estructura" />
        </AuTooltip>
        <AuTooltip text="Base de datos" placement="right">
          <AuButton variant="text" icon-only icon="database" aria-label="Base de datos" />
        </AuTooltip>
        <div class="ide__spacer" />
        <AuTooltip text="Terminal" shortcut="Alt+F12" placement="right">
          <AuButton variant="text" icon-only icon="terminal" aria-label="Terminal" />
        </AuTooltip>
        <AuTooltip text="Notificaciones" placement="right">
          <AuButton variant="text" icon-only icon="bell" aria-label="Notificaciones" />
        </AuTooltip>
      </nav>

      <!-- ====== Ventana Proyecto ====== -->
      <aside class="ide__tool">
        <div class="ide__tool-head">
          <span class="ide__tool-title">Proyecto</span>
          <AuIcon name="chevron-down" :size="14" class="ide__muted" />
          <div class="ide__spacer" />
          <AuButton variant="text" size="sm" icon-only icon="plus" aria-label="Nuevo" />
          <AuButton variant="text" size="sm" icon-only icon="more" aria-label="Opciones" />
        </div>
        <ProjectTree />
      </aside>

      <!-- ====== Editor ====== -->
      <main class="ide__editor">
        <AuTabs v-model="tab" :items="tabs" label="Archivos abiertos" @close="closeTab">
          <template #actions>
            <AuButton variant="text" size="sm" icon-only icon="more" aria-label="Más pestañas" class="ide__tab-more" />
          </template>

          <!-- Componentes -->
          <template #components>
            <div class="doc">
              <header class="doc__intro">
                <h1>Aura Design System <AuBadge color="primary">v0.1</AuBadge></h1>
                <p>Sistema de diseño compacto para herramientas internas, construido sobre las primitivas sin estilo de <code>@vuetify/v0</code>. Densidad de IDE, un solo acento y temas claro/oscuro.</p>
              </header>

              <AuBanner v-if="showBanner" type="info" title="Nueva versión de tokens." dismissible @dismiss="showBanner = false">
                Los colores ahora se definen con variables CSS por tema.
                <template #actions><a>Ver cambios</a><a>Ignorar</a></template>
              </AuBanner>

              <section class="doc__section">
                <h2>Botones</h2>
                <div class="doc__row">
                  <AuButton color="primary">Aceptar</AuButton>
                  <AuButton>Cancelar</AuButton>
                  <AuButton color="error">Eliminar</AuButton>
                  <AuButton disabled>Deshabilitado</AuButton>
                  <AuButton color="primary" loading>Guardando</AuButton>
                  <AuButton icon="plus">Con icono</AuButton>
                </div>
                <div class="doc__row">
                  <AuButton color="primary" size="sm">Pequeño</AuButton>
                  <AuButton size="sm">Pequeño</AuButton>
                  <AuButton color="primary" size="lg">Grande</AuButton>
                  <span class="doc__divider" />
                  <AuButton variant="text" icon-only icon="play" aria-label="Ejecutar" />
                  <AuButton variant="text" icon-only icon="bug" aria-label="Depurar" />
                  <AuButton variant="text" icon-only icon="settings" selected aria-label="Ajustes" />
                  <AuButton variant="text" icon="branch">main</AuButton>
                </div>
              </section>

              <section class="doc__section">
                <h2>Campos de texto</h2>
                <div class="doc__grid">
                  <AuTextField v-model="name" label="Nombre del proyecto" hint="Se usará como nombre del paquete." persistent-hint />
                  <AuTextField v-model="port" label="Puerto" :rules="portRules" mono />
                  <AuTextField label="Buscar" icon="search" placeholder="Clases, archivos, símbolos…" />
                  <AuTextField model-value="/usr/local/bin/node" label="Intérprete" disabled mono />
                </div>
              </section>

              <section class="doc__section">
                <h2>Selección</h2>
                <div class="doc__grid">
                  <AuSelect
                    v-model="sdk"
                    label="SDK del proyecto"
                    :options="[
                      { label: 'Node.js 22 LTS', value: 'node22', hint: '22.11.0' },
                      { label: 'Node.js 20 LTS', value: 'node20', hint: '20.18.1' },
                      { label: 'Bun', value: 'bun', hint: '1.2.0' },
                      { label: 'Deno', value: 'deno', hint: 'no instalado', disabled: true },
                    ]"
                  />
                  <AuSelect label="Codificación" placeholder="Elegir codificación" :options="[
                    { label: 'UTF-8', value: 'utf8' }, { label: 'ISO-8859-1', value: 'latin1' }, { label: 'UTF-16', value: 'utf16' },
                  ]" />
                </div>
                <div class="doc__cols">
                  <div class="doc__stack">
                    <AuCheckbox v-model="autoImport" label="Agregar imports automáticamente" />
                    <AuCheckbox v-model="optimize" label="Optimizar imports al guardar" />
                    <AuCheckbox v-model="mixed" indeterminate label="Inspecciones (parcial)" />
                    <AuCheckbox label="No disponible" disabled />
                  </div>
                  <div class="doc__stack">
                    <AuSwitch v-model="formatOnSave" label="Formatear al guardar" />
                    <AuSwitch v-model="powerSave" label="Modo ahorro de energía" />
                    <AuSwitch label="Deshabilitado" disabled />
                  </div>
                  <AuRadioGroup
                    v-model="lineSep"
                    label="Separador de línea"
                    :options="[
                      { label: 'LF — Unix y macOS (\\n)', value: 'lf' },
                      { label: 'CRLF — Windows (\\r\\n)', value: 'crlf' },
                      { label: 'CR — Mac clásico (\\r)', value: 'cr', disabled: true },
                    ]"
                  />
                </div>
              </section>

              <section class="doc__section">
                <h2>Avisos y etiquetas</h2>
                <div class="doc__stack">
                  <AuBanner type="success" title="Compilación correcta.">0 errores, 2 advertencias en 1,4 s.</AuBanner>
                  <AuBanner type="warning" title="Dependencia desactualizada.">
                    <code>vue</code> 3.4 → 3.5 disponible.
                    <template #actions><a>Actualizar</a></template>
                  </AuBanner>
                  <AuBanner type="error" title="Error de conexión.">No se pudo conectar a la base de datos en <code>localhost:5432</code>.</AuBanner>
                </div>
                <div class="doc__row">
                  <AuBadge>Borrador</AuBadge>
                  <AuBadge color="primary">Nuevo</AuBadge>
                  <AuBadge color="success">Activo</AuBadge>
                  <AuBadge color="warning">Beta</AuBadge>
                  <AuBadge color="error">Obsoleto</AuBadge>
                </div>
              </section>

              <section class="doc__section">
                <h2>Diálogos y tooltips</h2>
                <div class="doc__row">
                  <AuButton color="primary" @click="dialog = true">Abrir ajustes…</AuButton>
                  <AuButton color="error" @click="confirmDelete = true">Eliminar módulo…</AuButton>
                  <AuTooltip text="Reformatear código" shortcut="Ctrl+Alt+L" placement="top">
                    <AuButton>Pasa el cursor</AuButton>
                  </AuTooltip>
                </div>
              </section>
            </div>
          </template>

          <!-- Tokens -->
          <template #tokens>
            <div class="doc">
              <section class="doc__section">
                <h2>Color</h2>
                <div class="swatches">
                  <div v-for="[label, v] in swatches" :key="v" class="swatch">
                    <span class="swatch__chip" :style="{ background: `var(${v})` }" />
                    <span>{{ label }}</span>
                    <code>{{ v }}</code>
                  </div>
                </div>
              </section>
              <section class="doc__section">
                <h2>Tipografía</h2>
                <div v-for="[label, v, w] in typeScale" :key="v" class="type-row">
                  <code>{{ label }}</code>
                  <span :style="{ fontSize: `var(${v})`, fontWeight: w }">Construye herramientas rápidas y claras</span>
                </div>
                <div class="type-row">
                  <code>mono · 12</code>
                  <span class="mono">const aura = defineSystem({ density: 'compact' })</span>
                </div>
              </section>
              <section class="doc__section">
                <h2>Espaciado y radios</h2>
                <div class="doc__row doc__row--end">
                  <div v-for="n in [1, 2, 3, 4, 6, 8]" :key="n" class="space">
                    <span class="space__bar" :style="{ width: `var(--au-space-${n})`, height: `var(--au-space-${n})` }" />
                    <code>{{ n * 4 }}</code>
                  </div>
                  <span class="doc__divider" />
                  <div v-for="r in ['sm', 'md', 'lg', 'xl']" :key="r" class="space">
                    <span class="radius" :style="{ borderRadius: `var(--au-radius-${r})` }" />
                    <code>{{ r }}</code>
                  </div>
                </div>
              </section>
            </div>
          </template>

          <!-- Código -->
          <template #code>
            <pre class="code"><code><span class="ln">1</span><span class="c">&lt;!-- Botón de Aura Design System sobre ButtonRoot de v0 --&gt;</span>
<span class="ln">2</span><span class="k">&lt;script</span> <span class="p">setup</span> <span class="p">lang</span>=<span class="s">"ts"</span><span class="k">&gt;</span>
<span class="ln">3</span><span class="k">import</span> { <span class="t">ButtonRoot</span> } <span class="k">from</span> <span class="s">'@vuetify/v0'</span>
<span class="ln">4</span>
<span class="ln">5</span><span class="f">withDefaults</span>(<span class="f">defineProps</span>&lt;{ <span class="p">color</span>?: <span class="s">'primary'</span> | <span class="s">'neutral'</span> }&gt;(), {
<span class="ln">6</span>  <span class="p">color</span>: <span class="s">'neutral'</span>,
<span class="ln">7</span>})
<span class="ln">8</span><span class="k">&lt;/script&gt;</span>
<span class="ln">9</span>
<span class="ln">10</span><span class="k">&lt;template&gt;</span>
<span class="ln">11</span>  <span class="k">&lt;ButtonRoot</span> <span class="p">class</span>=<span class="s">"au-button"</span> <span class="p">:class</span>=<span class="s">"`au-button--${variant}`"</span><span class="k">&gt;</span>
<span class="ln">12</span>    <span class="k">&lt;slot</span> <span class="k">/&gt;</span>
<span class="ln">13</span>  <span class="k">&lt;/ButtonRoot&gt;</span>
<span class="ln">14</span><span class="k">&lt;/template&gt;</span></code></pre>
          </template>
        </AuTabs>
      </main>
    </div>

    <!-- ====== Barra de estado ====== -->
    <footer class="ide__status">
      <span class="ide__crumbs">aura-ui <AuIcon name="chevron-right" :size="12" /> src <AuIcon name="chevron-right" :size="12" /> components <AuIcon name="chevron-right" :size="12" /> AuButton.vue</span>
      <div class="ide__spacer" />
      <span>14:3</span><span>{{ lineSep.toUpperCase() }}</span><span>UTF-8</span><span>2 espacios</span>
      <AuIcon name="success" :size="14" class="ide__ok" />
    </footer>

    <!-- ====== Diálogos ====== -->
    <AuDialog v-model="dialog" title="Ajustes" description="Preferencias del editor para este proyecto." :width="520">
      <AuTextField v-model="name" label="Nombre del proyecto" />
      <AuSelect v-model="sdk" label="SDK" :options="[
        { label: 'Node.js 22 LTS', value: 'node22' }, { label: 'Node.js 20 LTS', value: 'node20' }, { label: 'Bun', value: 'bun' },
      ]" />
      <AuSwitch v-model="formatOnSave" label="Formatear al guardar" />
      <AuCheckbox v-model="autoImport" label="Agregar imports automáticamente" />
      <template #footer="{ close }">
        <AuButton @click="close">Cancelar</AuButton>
        <AuButton color="primary" @click="close">Aceptar</AuButton>
      </template>
    </AuDialog>

    <AuDialog v-model="confirmDelete" title="¿Eliminar el módulo «api-client»?" :width="420">
      Se eliminarán 24 archivos. Esta acción no se puede deshacer.
      <template #footer="{ close }">
        <AuButton @click="close">Cancelar</AuButton>
        <AuButton color="error" @click="close">Eliminar</AuButton>
      </template>
    </AuDialog>
  </div>
</template>

<style>
.ide { display: grid; grid-template-rows: 40px 1fr 24px; height: 100vh; overflow: hidden; }
.ide__spacer { flex: 1; }
.ide__muted { color: var(--au-icon); }

/* barra principal */
.ide__toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  background: var(--au-bg-panel);
  border-bottom: 1px solid var(--au-border-strong);
}
.ide__brand {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin: 0 6px 0 4px;
  border-radius: 6px;
  background: linear-gradient(135deg, #3574f0, #9a5cf0);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ide__sep { width: 1px; height: 20px; margin: 0 4px; background: var(--au-border-strong); }
.ide__run { color: var(--au-success) !important; }
.ide__stop { color: var(--au-error) !important; }

.ide__main { display: grid; grid-template-columns: 40px 260px 1fr; min-height: 0; }

/* franja */
.ide__stripe {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 0;
  background: var(--au-bg-panel);
  border-right: 1px solid var(--au-border-strong);
}

/* ventana de herramientas */
.ide__tool {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  background: var(--au-bg-panel);
  border-right: 1px solid var(--au-border-strong);
}
.ide__tool-head { display: flex; align-items: center; gap: 4px; height: 38px; padding: 0 6px 0 12px; }
.ide__tool-title { font-weight: var(--au-weight-semibold); }

/* editor */
.ide__editor { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--au-bg-canvas); }
.ide__editor > .au-tabs { flex: 1; }
.ide__tab-more { align-self: center; margin-right: 6px; }

/* barra de estado */
.ide__status {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 12px;
  font-size: var(--au-text-sm);
  color: var(--au-text-secondary);
  background: var(--au-bg-panel);
  border-top: 1px solid var(--au-border-strong);
}
.ide__crumbs { display: inline-flex; align-items: center; gap: 4px; }
.ide__ok { color: var(--au-success); }

/* documentación */
.doc { max-width: 920px; padding: 28px 36px 64px; display: flex; flex-direction: column; gap: 28px; }
.doc__intro h1 { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; font-size: var(--au-text-2xl); font-weight: 600; letter-spacing: -0.01em; }
.doc__intro p { margin: 0; max-width: 640px; color: var(--au-text-secondary); font-size: var(--au-text-lg); line-height: 1.5; }
.doc code { font-size: 0.92em; padding: 1px 4px; border-radius: var(--au-radius-sm); background: var(--au-bg-sunken); }
.doc__section { display: flex; flex-direction: column; gap: 14px; }
.doc__section h2 {
  margin: 0;
  padding-bottom: 8px;
  font-size: var(--au-text-lg);
  font-weight: var(--au-weight-semibold);
  border-bottom: 1px solid var(--au-border);
}
.doc__row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.doc__row--end { align-items: flex-end; gap: 16px; }
.doc__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.doc__grid > .au-select { display: flex; }
.doc__cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.doc__stack { display: flex; flex-direction: column; gap: 8px; }
.doc__divider { width: 1px; height: 20px; background: var(--au-border-strong); margin: 0 4px; }

.swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }
.swatch { display: grid; grid-template-columns: 32px 1fr; grid-template-rows: auto auto; column-gap: 10px; align-items: center; padding: 8px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.swatch__chip { grid-row: span 2; width: 32px; height: 32px; border-radius: var(--au-radius-md); box-shadow: inset 0 0 0 1px rgb(127 127 127 / 0.25); }
.swatch code { background: none !important; padding: 0 !important; color: var(--au-text-secondary); font-size: var(--au-text-xs) !important; }

.type-row { display: grid; grid-template-columns: 140px 1fr; align-items: baseline; gap: 16px; padding: 6px 0; border-bottom: 1px dashed var(--au-border); }
.type-row code { background: none !important; color: var(--au-text-secondary); }
.mono { font-family: var(--au-font-mono); font-size: var(--au-text-sm); }

.space { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.space code { background: none !important; color: var(--au-text-secondary); }
.space__bar { display: block; background: var(--au-accent); border-radius: 1px; }
.radius { width: 40px; height: 40px; border: 1.5px solid var(--au-accent); background: var(--au-info-bg); }

/* código */
.code { margin: 0; padding: 12px 0; font-size: var(--au-text-sm); line-height: 1.7; color: var(--au-syn-type); }
.code .ln { display: inline-block; width: 48px; padding-right: 16px; text-align: right; color: var(--au-text-disabled); user-select: none; }
.code .k { color: var(--au-syn-keyword); }
.code .s { color: var(--au-syn-string); }
.code .c { color: var(--au-syn-comment); font-style: italic; }
.code .f { color: var(--au-syn-function); }
.code .p { color: var(--au-syn-prop); }
.code .t { color: var(--au-syn-type); }
</style>
