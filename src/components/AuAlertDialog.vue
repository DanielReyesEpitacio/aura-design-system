<script setup lang="ts">
import {
  AlertDialogRoot,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from '@vuetify/v0'
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import { useColor } from './color'

/** Confirmación que interrumpe: acciones destructivas o irreversibles. `type` pone icono y color del botón de confirmar. */
const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
    type?: 'error' | 'warning' | 'info' | 'success'
  }>(),
  { confirmText: 'Aceptar', cancelText: 'Cancelar', type: 'error' },
)
const open = defineModel<boolean>({ default: false })
const emit = defineEmits<{ confirm: [] }>()
const icon = computed(() => ({ error: 'error', warning: 'warning', info: 'info', success: 'success' } as const)[props.type])
/* El botón de confirmar es rojo solo si la acción es destructiva. */
const confirmColor = useColor(() => (props.type === 'error' ? 'error' : 'primary'))
const iconColor = useColor(() => props.type)

function confirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <AlertDialogRoot v-model="open">
    <AlertDialogContent class="au-dialog au-alert" scrim>
      <div class="au-alert__body">
        <slot name="prepend"><AuIcon :name="icon" :size="20" class="au-alert__icon" :class="iconColor.class" /></slot>
        <div class="au-alert__text">
          <AlertDialogTitle class="au-dialog__title"><slot name="title">{{ title }}</slot></AlertDialogTitle>
          <AlertDialogDescription v-if="description || $slots.default" class="au-alert__desc">
            <slot>{{ description }}</slot>
          </AlertDialogDescription>
        </div>
      </div>
      <footer class="au-dialog__footer">
        <slot name="actions" :confirm="confirm" :cancel="() => (open = false)">
        <AlertDialogCancel class="au-button au-button--flat au-button--md au-color au-color--neutral">{{ cancelText }}</AlertDialogCancel>
        <AlertDialogAction
          class="au-button au-button--flat au-button--md"
          :class="confirmColor.class"
          @action="confirm"
        >
          {{ confirmText }}
        </AlertDialogAction>
        </slot>
      </footer>
    </AlertDialogContent>
  </AlertDialogRoot>
</template>

<style>
.au-alert { width: 420px; }
.au-alert__body { display: flex; gap: 12px; padding: 20px 20px 4px; }
.au-alert__icon { margin-top: 1px; color: var(--au-c); }
.au-alert__text { display: flex; flex-direction: column; gap: 6px; }
.au-alert__desc { margin: 0; color: var(--au-text-secondary); }
</style>
