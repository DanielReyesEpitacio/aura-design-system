<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '../theme'

/** Aplica un tema solo a su contenido (como v-theme-provider). Sin `theme`, hereda el actual. */
const props = withDefaults(defineProps<{ theme?: string; as?: string; withBackground?: boolean }>(), { as: 'div' })
const t = useTheme()
const resolved = computed(() => (props.theme && props.theme in t.themes.value ? t.resolve(props.theme) : t.current.value))
</script>

<template>
  <component
    :is="as"
    class="au-theme-provider"
    :class="{ 'au-theme-provider--bg': withBackground }"
    :data-theme="resolved.name"
    :data-au-mode="resolved.dark ? 'dark' : 'light'"
  >
    <slot :theme="resolved" />
  </component>
</template>

<style>
.au-theme-provider { color: var(--au-text); }
.au-theme-provider--bg { background: var(--au-bg-canvas); }
</style>
