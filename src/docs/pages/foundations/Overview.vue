<script setup lang="ts">
import { AuCard, AuIcon, AuButton, AuBanner } from '../../../components'
import DocPage from '../../DocPage.vue'
import { sections } from '../../router'

const principles = [
  { icon: 'zap', title: 'Densidad de herramienta', text: 'Controles de 28px, filas de 24px y texto base de 13px. Pensado para pantallas de trabajo, no para landings.' },
  { icon: 'palette', title: 'Un solo acento', text: 'El azul marca la acción principal, el foco y la selección. Todo lo demás vive en neutros fríos.' },
  { icon: 'layers', title: 'Lógica de v0, estilo de Aura', text: 'Accesibilidad, teclado y estado vienen de las primitivas de @vuetify/v0. Aura sólo pone CSS y tokens.' },
  { icon: 'eye', title: 'Accesible por defecto', text: 'Roles ARIA, foco visible, contraste AA en texto y gráficos validados para daltonismo.' },
] as const

const counts = { components: 60, pages: sections[1]!.routes.length, templates: sections[2]!.routes.length }

const install = `pnpm add @quetzalcoders/aura-design-system

// main.ts
import { createApp } from 'vue'
import { createAura } from '@quetzalcoders/aura-design-system'
import '@quetzalcoders/aura-design-system/style.css'   // estilos y tokens
import '@quetzalcoders/aura-design-system/fonts.css'   // opcional: Inter y JetBrains Mono

createApp(App).use(createAura()).mount('#app')

// createAura() registra todos los componentes: úsalos sin importarlos
<AuButton color="primary">Guardar</AuButton>

// o regístralos tú: createAura({ components: false }) + import { AuButton } from '@quetzalcoders/aura-design-system'`
</script>

<template>
  <DocPage
    category="Aura Design System"
    title="Un sistema de diseño compacto para software de trabajo"
    description="Aura es un sistema de diseño para paneles de administración, herramientas internas y aplicaciones densas en datos. Toma la sobriedad de los IDE modernos y la lleva a componentes Vue listos para producción."
  >
    <div class="ov-stats">
      <div><strong>{{ counts.components }}+</strong><span>componentes</span></div>
      <div><strong>{{ counts.pages }}</strong><span>páginas de componentes</span></div>
      <div><strong>{{ counts.templates }}</strong><span>plantillas completas</span></div>
      <div><strong>2</strong><span>temas (claro/oscuro)</span></div>
    </div>

    <section class="doc-stack">
      <h2 class="doc__h2">Principios</h2>
      <div class="doc-grid-2">
        <AuCard v-for="p in principles" :key="p.title" :title="p.title" :icon="p.icon">
          <p class="doc-muted" style="margin: 0">{{ p.text }}</p>
        </AuCard>
      </div>
    </section>

    <section class="doc-stack">
      <h2 class="doc__h2">Plantillas</h2>
      <p class="doc-muted" style="margin: 0">Pantallas completas construidas sólo con componentes de Aura. Ábrelas para ver el sistema funcionando en casos reales.</p>
      <div class="doc-grid-3">
        <RouterLink v-for="t in sections[2]!.routes" :key="t.path" :to="t.path" class="ov-template">
          <AuIcon :name="t.icon ?? 'grid'" :size="20" />
          <strong>{{ t.title }}</strong>
          <AuIcon name="arrow-right" :size="14" class="ov-template__go" />
        </RouterLink>
      </div>
    </section>

    <section class="doc-stack">
      <h2 class="doc__h2">Empezar</h2>
      <pre class="ov-code"><code>{{ install }}</code></pre>
      <AuBanner type="info" title="Tema">
        Instala <code>createAura()</code> y cambia de tema con <code>useTheme()</code>: claro, oscuro, sistema o los tuyos. Los componentes sólo leen variables <code>--au-*</code>. <RouterLink to="/temas">Ver temas</RouterLink>.
      </AuBanner>
      <div class="doc-row">
        <RouterLink to="/botones"><AuButton color="primary" icon="arrow-right">Ver componentes</AuButton></RouterLink>
        <RouterLink to="/plantillas/dashboard"><AuButton icon="grid">Abrir el dashboard</AuButton></RouterLink>
      </div>
    </section>
  </DocPage>
</template>

<style>
.ov-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); overflow: hidden; background: var(--au-border-strong); }
.ov-stats > div { display: flex; flex-direction: column; gap: 2px; padding: 16px; background: var(--au-bg-canvas); }
.ov-stats strong { font-size: 24px; font-weight: var(--au-weight-semibold); }
.ov-stats span { color: var(--au-text-secondary); }
.ov-template { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); color: var(--au-text); text-decoration: none; transition: border-color var(--au-duration) var(--au-ease), box-shadow var(--au-duration) var(--au-ease); }
.ov-template > .au-icon:first-child { color: var(--au-accent); }
.ov-template strong { flex: 1; font-weight: var(--au-weight-medium); }
.ov-template__go { color: var(--au-icon); }
.ov-template:hover { border-color: var(--au-border-control-hover); box-shadow: var(--au-shadow-popup); }
.ov-code { margin: 0; padding: 14px 16px; border-radius: var(--au-radius-lg); background: var(--au-bg-panel); border: 1px solid var(--au-border-strong); font-size: var(--au-text-sm); line-height: 1.6; overflow: auto; }
@media (max-width: 760px) { .ov-stats { grid-template-columns: 1fr 1fr; } }
</style>
