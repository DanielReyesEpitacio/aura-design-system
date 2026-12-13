<script setup lang="ts">
import { useRoute } from 'vue-router'
import { AuToaster, AuIcon } from './components'
import DocsLayout from './docs/DocsLayout.vue'

const route = useRoute()
</script>

<template>
  <template v-if="route.meta.bare">
    <RouterView v-slot="{ Component, route: r }">
      <Transition name="au-fade" mode="out-in">
        <component :is="Component" :key="r.path" />
      </Transition>
    </RouterView>
    <RouterLink to="/" class="back-docs" title="Volver a la documentación">
      <AuIcon name="arrow-left" :size="14" /> Documentación
    </RouterLink>
  </template>
  <DocsLayout v-else />
  <AuToaster />
</template>

<style>
.back-docs {
  position: fixed;
  left: 50%;
  bottom: 14px;
  z-index: var(--au-z-toast);
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 14px;
  border-radius: var(--au-radius-full);
  background: var(--au-text);
  color: var(--au-bg-canvas);
  font-size: var(--au-text-sm);
  text-decoration: none;
  box-shadow: var(--au-shadow-dialog);
  opacity: 0.88;
}
.back-docs:hover { opacity: 1; }
</style>
