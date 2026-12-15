<script setup lang="ts">
/**
 * Fila de acciones al pie de la tarjeta. Los botones van a la izquierda;
 * pon un `<AuSpacer />` delante para llevarlos a la derecha.
 */
defineProps<{}>()
</script>

<template>
  <div class="au-card-actions"><slot /></div>
</template>

<style>
.au-card-actions { display: flex; flex: none; align-items: center; gap: 8px; min-height: 48px; padding: 8px calc(var(--_p, 16px) - 4px); }
</style>
