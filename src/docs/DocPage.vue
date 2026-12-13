<script setup lang="ts">
import { AuIcon, AuBadge } from '../components'

/** Plantilla de página de documentación con guía de uso (hacer / evitar). */
defineProps<{
  title: string
  description: string
  category?: string
  components?: string[]
  primitives?: string[]
  dos?: string[]
  donts?: string[]
}>()
</script>

<template>
  <article class="doc">
    <header class="doc__header">
      <span v-if="category" class="doc__category">{{ category }}</span>
      <h1 class="doc__title">{{ title }}</h1>
      <p class="doc__lead">{{ description }}</p>
      <div v-if="components || primitives" class="doc__meta">
        <span v-if="components" class="doc__meta-row">
          <span class="doc__meta-label">Componentes</span>
          <code v-for="c in components" :key="c">{{ c }}</code>
        </span>
        <span v-if="primitives" class="doc__meta-row">
          <span class="doc__meta-label">Primitivas v0</span>
          <AuBadge v-for="p in primitives" :key="p" color="primary">{{ p }}</AuBadge>
        </span>
      </div>
    </header>

    <div class="doc__body"><slot /></div>

    <section v-if="dos || donts" class="doc__guide">
      <h2 class="doc__h2">Guía de uso</h2>
      <div class="doc__guide-grid">
        <div v-if="dos" class="doc__guide-col doc__guide-col--do">
          <h3><AuIcon name="success" /> Hacer</h3>
          <ul><li v-for="d in dos" :key="d">{{ d }}</li></ul>
        </div>
        <div v-if="donts" class="doc__guide-col doc__guide-col--dont">
          <h3><AuIcon name="error" /> Evitar</h3>
          <ul><li v-for="d in donts" :key="d">{{ d }}</li></ul>
        </div>
      </div>
    </section>
  </article>
</template>

<style>
.doc { max-width: 980px; margin: 0 auto; padding: 36px 40px 96px; display: flex; flex-direction: column; gap: 36px; }
.doc__header { display: flex; flex-direction: column; gap: 8px; }
.doc__category { font-size: var(--au-text-xs); font-weight: var(--au-weight-semibold); color: var(--au-accent); text-transform: uppercase; letter-spacing: 0.06em; }
.doc__title { margin: 0; font-size: 28px; font-weight: var(--au-weight-semibold); letter-spacing: -0.02em; }
.doc__lead { margin: 0; max-width: 720px; font-size: var(--au-text-lg); line-height: 1.55; color: var(--au-text-secondary); }
.doc__meta { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
.doc__meta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.doc__meta-label { width: 110px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.doc code { padding: 1px 5px; border-radius: var(--au-radius-sm); background: var(--au-bg-sunken); font-size: 0.92em; }
.doc pre code { padding: 0; background: none; }
.doc__body { display: flex; flex-direction: column; gap: 36px; }
.doc__h2 { margin: 0 0 4px; padding-bottom: 8px; border-bottom: 1px solid var(--au-border-strong); font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); }
.doc__guide-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 12px; }
.doc__guide-col { padding: 14px 16px; border-radius: var(--au-radius-lg); border-top: 3px solid; background: var(--au-bg-panel); }
.doc__guide-col h3 { display: flex; align-items: center; gap: 6px; margin: 0 0 8px; font-size: var(--au-text-md); }
.doc__guide-col ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; color: var(--au-text-secondary); }
.doc__guide-col--do { border-color: var(--au-success); }
.doc__guide-col--do h3 { color: var(--au-success); }
.doc__guide-col--dont { border-color: var(--au-error); }
.doc__guide-col--dont h3 { color: var(--au-error); }
.doc-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; width: 100%; }
.doc-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; width: 100%; }
.doc-stack { display: flex; flex-direction: column; gap: 10px; }
.doc-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.doc-muted { color: var(--au-text-secondary); }
@media (max-width: 760px) { .doc { padding: 24px 16px 64px; } .doc__guide-grid { grid-template-columns: 1fr; } }
</style>
