<script setup lang="ts">
import { computed } from 'vue'
import { AvatarRoot, AvatarImage, AvatarFallback } from '@vuetify/v0'

/** Avatar con imagen o iniciales; color estable derivado del nombre. */
const props = withDefaults(
  defineProps<{ name: string; src?: string; size?: number; status?: 'online' | 'away' | 'busy' | 'offline'; square?: boolean }>(),
  { size: 28 },
)
const initials = computed(() =>
  props.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join(''),
)
const hue = computed(() => [...props.name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7))
</script>

<template>
  <span class="au-avatar" :class="{ 'au-avatar--square': square }" :style="{ '--_s': `${size}px`, '--_h': hue }" :title="name">
    <AvatarRoot class="au-avatar__root">
      <slot :initials="initials">
        <AvatarImage v-if="src" :src="src" :alt="name" class="au-avatar__img" />
        <AvatarFallback class="au-avatar__fallback">{{ initials }}</AvatarFallback>
      </slot>
    </AvatarRoot>
    <slot name="badge" :status="status"><span v-if="status" class="au-avatar__status" :class="`au-avatar__status--${status}`" /></slot>
  </span>
</template>

<style>
.au-avatar { position: relative; display: inline-block; width: var(--_s); height: var(--_s); flex: none; }
.au-avatar__root { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; }
.au-avatar--square .au-avatar__root { border-radius: 25%; }
.au-avatar__img { width: 100%; height: 100%; object-fit: cover; display: block; }
.au-avatar__fallback {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: hsl(var(--_h) 55% 88%);
  color: hsl(var(--_h) 45% 30%);
  font-size: calc(var(--_s) * 0.4);
  font-weight: var(--au-weight-semibold);
  line-height: 1;
}
[data-au-mode='dark'] .au-avatar__fallback { background: hsl(var(--_h) 30% 28%); color: hsl(var(--_h) 60% 82%); }
.au-avatar__status { position: absolute; right: -1px; bottom: -1px; width: max(8px, calc(var(--_s) * 0.3)); height: max(8px, calc(var(--_s) * 0.3)); border: 2px solid var(--au-bg-canvas); border-radius: 50%; }
.au-avatar__status--online { background: var(--au-success); }
.au-avatar__status--away { background: var(--au-warning); }
.au-avatar__status--busy { background: var(--au-error); }
.au-avatar__status--offline { background: var(--au-text-disabled); }
</style>
