<script setup lang="ts">
import AuBreadcrumbs from './AuBreadcrumbs.vue'

/** Cabecera de página: ruta, título, descripción, acciones y pestañas/filtros debajo. */
defineProps<{ title?: string; description?: string; breadcrumbs?: { label: string; to?: string }[] }>()
</script>

<template>
  <header class="au-page-header">
    <slot name="breadcrumbs"><AuBreadcrumbs v-if="breadcrumbs" :items="breadcrumbs" /></slot>
    <div class="au-page-header__row">
      <slot name="prepend" />
      <div class="au-page-header__titles">
        <h1 class="au-page-header__title"><slot name="title">{{ title }}</slot><slot name="title-extra" /></h1>
        <p v-if="description || $slots.subtitle" class="au-page-header__desc"><slot name="subtitle">{{ description }}</slot></p>
      </div>
      <div v-if="$slots.actions || $slots.append" class="au-page-header__actions"><slot name="append" /><slot name="actions" /></div>
    </div>
    <slot />
  </header>
</template>

<style>
.au-page-header { display: flex; flex-direction: column; gap: 10px; }
.au-page-header__row { display: flex; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.au-page-header__titles { flex: 1; min-width: 240px; }
.au-page-header__title { display: flex; align-items: center; gap: 10px; margin: 0; font-size: var(--au-text-xl); font-weight: var(--au-weight-semibold); letter-spacing: -0.01em; line-height: 1.3; }
.au-page-header__desc { margin: 4px 0 0; color: var(--au-text-secondary); max-width: 720px; }
.au-page-header__actions { display: flex; align-items: center; gap: 8px; }
</style>
