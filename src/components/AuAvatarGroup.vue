<script setup lang="ts">
import { computed } from 'vue'
import AuAvatar from './AuAvatar.vue'

/** Pila de avatares con contador de los que no caben. */
const props = withDefaults(defineProps<{ people: { name: string; src?: string }[]; max?: number; size?: number }>(), { max: 4, size: 26 })
const shown = computed(() => props.people.slice(0, props.max))
const rest = computed(() => props.people.length - shown.value.length)
</script>

<template>
  <span class="au-avatars" :style="{ '--_s': `${size}px` }">
    <template v-for="(p, index) in shown" :key="p.name">
      <slot name="item" :item="p" :index="index" :size="size"><AuAvatar :name="p.name" :src="p.src" :size="size" class="au-avatars__item" /></slot>
    </template>
    <slot v-if="rest > 0" name="more" :rest="rest" :hidden="people.slice(max)">
      <span class="au-avatars__more" :title="people.slice(max).map((p) => p.name).join(', ')">+{{ rest }}</span>
    </slot>
  </span>
</template>

<style>
.au-avatars { display: inline-flex; align-items: center; }
.au-avatars__item, .au-avatars__more { margin-left: calc(var(--_s) * -0.3); box-shadow: 0 0 0 2px var(--au-bg-canvas); border-radius: 50%; }
.au-avatars__item:first-child { margin-left: 0; }
.au-avatars__more { display: grid; place-items: center; width: var(--_s); height: var(--_s); background: var(--au-bg-hover); color: var(--au-text-secondary); font-size: calc(var(--_s) * 0.38); font-weight: var(--au-weight-semibold); }
</style>
