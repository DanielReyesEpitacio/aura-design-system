<script setup lang="ts">
/** Título de la barra, como `v-app-bar-title`. Equivale a la prop/slot `title` de AuAppBar. */
withDefaults(defineProps<{ text?: string; tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" class="au-appbar__title"><slot>{{ text }}</slot></component>
</template>
