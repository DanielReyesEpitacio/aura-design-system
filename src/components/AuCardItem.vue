<script setup lang="ts">
import AuIcon from './AuIcon.vue'
import AuAvatar from './AuAvatar.vue'
import AuCardTitle from './AuCardTitle.vue'
import AuCardSubtitle from './AuCardSubtitle.vue'
import type { IconName } from './icons'

/** Cabecera de una tarjeta: elemento delante, título, subtítulo y elemento detrás. */
export interface CardItemProps {
  /** Título. */
  title?: string | number
  /** Subtítulo. */
  subtitle?: string | number
  /** Icono delante del título. */
  prependIcon?: IconName
  /** Icono detrás del título. */
  appendIcon?: IconName
  /** Imagen de avatar delante del título (URL). */
  prependAvatar?: string
  /** Imagen de avatar detrás del título (URL). */
  appendAvatar?: string
  /** Altura: `default`, `comfortable` o `compact`. */
  density?: 'default' | 'comfortable' | 'compact'
}
defineProps<CardItemProps>()
defineSlots<{
  default?: () => unknown
  prepend?: () => unknown
  append?: () => unknown
  title?: () => unknown
  subtitle?: () => unknown
}>()
</script>

<template>
  <div class="au-card-item" :class="density && density !== 'default' ? `au-card-item--${density}` : undefined">
    <div v-if="$slots.prepend || prependIcon || prependAvatar" class="au-card-item__prepend">
      <slot name="prepend">
        <AuAvatar v-if="prependAvatar" :src="prependAvatar" name="" :size="32" />
        <AuIcon v-else-if="prependIcon" :name="prependIcon" class="au-card-item__icon" />
      </slot>
    </div>
    <div class="au-card-item__content">
      <AuCardTitle v-if="title != null || $slots.title"><slot name="title">{{ title }}</slot></AuCardTitle>
      <AuCardSubtitle v-if="subtitle != null || $slots.subtitle"><slot name="subtitle">{{ subtitle }}</slot></AuCardSubtitle>
      <slot />
    </div>
    <div v-if="$slots.append || appendIcon || appendAvatar" class="au-card-item__append">
      <slot name="append">
        <AuAvatar v-if="appendAvatar" :src="appendAvatar" name="" :size="32" />
        <AuIcon v-else-if="appendIcon" :name="appendIcon" class="au-card-item__icon" />
      </slot>
    </div>
  </div>
</template>

<style>
.au-card-item { display: flex; align-items: flex-start; gap: 8px; min-height: 40px; padding: 12px 12px 12px var(--_p, 16px); }
.au-card-item--comfortable { padding-top: 8px; padding-bottom: 8px; }
.au-card-item--compact { padding-top: 4px; padding-bottom: 4px; min-height: 32px; }
.au-card-item__prepend, .au-card-item__append { display: flex; align-items: center; gap: 4px; flex: none; }
.au-card-item__append { margin-top: -2px; }
.au-card-item__icon { margin-top: 2px; color: var(--au-card-subtle, var(--au-icon)); }
.au-card-item__content { flex: 1 1 auto; min-width: 0; align-self: center; }
</style>
