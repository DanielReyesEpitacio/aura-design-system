<script setup lang="ts">
import { RatingRoot, RatingItem } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'

withDefaults(defineProps<{ size?: number; half?: boolean; readonly?: boolean; disabled?: boolean }>(), { size: 5 })
const model = defineModel<number>({ default: 0 })
</script>

<template>
  <RatingRoot v-slot="{ items }" v-model="model" class="au-rating" :size="size" :half="half" :readonly="readonly" :disabled="disabled">
    <RatingItem v-for="item in items" :key="item.value" class="au-rating__item" :index="item.value">
      <slot name="item" :value="item.value" :is-filled="model >= item.value" :is-half="model > item.value - 1 && model < item.value">
        <AuIcon name="star" class="au-rating__bg" />
        <AuIcon name="star" class="au-rating__fg" />
      </slot>
      <span v-if="$slots['item-label']" class="au-rating__label"><slot name="item-label" :value="item.value" /></span>
    </RatingItem>
  </RatingRoot>
</template>

<style>
.au-rating { display: inline-flex; gap: 2px; border-radius: var(--au-radius-md); }
.au-rating:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 2px; }
.au-rating__item { position: relative; display: grid; color: var(--au-border-control); cursor: pointer; }
.au-rating__item > * { grid-area: 1 / 1; }
.au-rating__fg { color: #f2b01e; fill: #f2b01e; clip-path: inset(0 100% 0 0); }
.au-rating__item[data-state='full'] .au-rating__fg { clip-path: inset(0); }
.au-rating__item[data-state='half'] .au-rating__fg { clip-path: inset(0 50% 0 0); }
.au-rating[data-readonly] .au-rating__item, .au-rating[data-disabled] .au-rating__item { cursor: default; }
.au-rating[data-disabled] { opacity: 0.5; }
.au-rating__label { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); font-size: var(--au-text-xs); color: var(--au-text-secondary); white-space: nowrap; }
</style>
