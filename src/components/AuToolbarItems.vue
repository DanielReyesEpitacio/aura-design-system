<script setup lang="ts">
import { useColorValue } from './color'
/**
 * Grupo de acciones dentro de `AuToolbar` que ocupa todo el alto de la barra
 * (botones planos tipo pestaña).
 */
defineProps<{
  /** Color de los botones del grupo. */
  color?: string
}>()

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <div class="au-toolbar-items" :style="color ? { color: toCss(color) } : undefined"><slot /></div>
</template>

<style>
.au-toolbar-items { display: flex; align-self: stretch; align-items: stretch; }
.au-toolbar-items > .au-button { height: auto; border-radius: 0; }
</style>
