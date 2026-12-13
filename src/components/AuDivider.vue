<script setup lang="ts">
defineProps<{ vertical?: boolean; label?: string }>()
</script>

<template>
  <div v-if="label || $slots.default" class="au-divider-label" role="separator"><slot>{{ label }}</slot></div>
  <hr v-else class="au-divider" :class="vertical ? 'au-divider--v' : 'au-divider--h'" :aria-orientation="vertical ? 'vertical' : 'horizontal'" />
</template>
