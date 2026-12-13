<script setup lang="ts">
import AuIcon from './AuIcon.vue'
import { useToast } from './toast'
import { collapseHooks } from './transitions'

/** Contenedor de notificaciones. Móntalo una sola vez (normalmente en App.vue). */
const { items, dismiss } = useToast()
// Salida: se desliza a la derecha y se pliega, y los demás toasts ocupan su hueco sin saltos.
const { onLeave } = collapseHooks('y', { leaveTransform: 'translateX(24px)' })
const icons = { neutral: 'bell', info: 'info', success: 'success', warning: 'warning', error: 'error' } as const
</script>

<template>
  <Teleport to="body">
    <TransitionGroup tag="ol" name="au-toast" class="au-toaster" aria-live="polite" @leave="onLeave">
      <li v-for="t in items" :key="t.id" class="au-toast" :class="`au-toast--${t.type}`" :role="t.type === 'error' ? 'alert' : 'status'">
        <slot name="item" :toast="t" :dismiss="() => dismiss(t.id)">
          <slot name="prepend" :toast="t"><AuIcon :name="icons[t.type]" class="au-toast__icon" /></slot>
          <div class="au-toast__body">
            <strong class="au-toast__title"><slot name="title" :toast="t">{{ t.title }}</slot></strong>
            <span v-if="t.description || $slots.text" class="au-toast__desc"><slot name="text" :toast="t">{{ t.description }}</slot></span>
            <slot name="actions" :toast="t" :dismiss="() => dismiss(t.id)">
              <button v-if="t.action" type="button" class="au-toast__action" @click="t.action.onClick(); dismiss(t.id)">{{ t.action.label }}</button>
            </slot>
          </div>
          <button type="button" class="au-toast__x" aria-label="Cerrar" @click="dismiss(t.id)"><slot name="close" :toast="t"><AuIcon name="close" :size="14" /></slot></button>
        </slot>
      </li>
    </TransitionGroup>
  </Teleport>
</template>

<style>
.au-toaster {
  position: fixed;
  right: 16px;
  bottom: 40px;
  z-index: var(--au-z-toast);
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 360px;
  max-width: calc(100vw - 32px);
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}
.au-toast {
  display: flex;
  gap: 10px;
  padding: 12px 10px 12px 14px;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated);
  box-shadow: var(--au-shadow-dialog);
  pointer-events: auto;
}
.au-toast__icon { margin-top: 1px; color: var(--au-icon); }
.au-toast--info .au-toast__icon { color: var(--au-info); }
.au-toast--success .au-toast__icon { color: var(--au-success); }
.au-toast--warning .au-toast__icon { color: var(--au-warning); }
.au-toast--error .au-toast__icon { color: var(--au-error); }
.au-toast__body { flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
.au-toast__title { font-weight: var(--au-weight-semibold); }
.au-toast__desc { color: var(--au-text-secondary); }
.au-toast__action { margin-top: 4px; padding: 0; border: 0; background: none; color: var(--au-text-link); cursor: pointer; }
.au-toast__action:hover { text-decoration: underline; }
.au-toast__x { display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.au-toast__x:hover { background: var(--au-bg-hover); }

.au-toast-enter-active { transition: all var(--au-duration-slow) var(--au-ease-out); }
.au-toast-enter-from { opacity: 0; transform: translateY(12px); }
.au-toast-move { transition: transform var(--au-duration-slow) var(--au-ease-out); }
</style>
