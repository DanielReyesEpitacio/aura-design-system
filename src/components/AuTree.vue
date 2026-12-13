<script setup lang="ts">
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

export interface TreeNode {
  id: string
  label: string
  icon?: IconName
  hint?: string
  muted?: boolean
  children?: TreeNode[]
}

/**
 * Árbol jerárquico con teclado (↑ ↓ ← →, Enter).
 * `v-model` = id seleccionado; `v-model:expanded` = ids abiertos.
 */
const props = defineProps<{ nodes: TreeNode[]; label?: string }>()
const selected = defineModel<string>()
const expanded = defineModel<string[]>('expanded', { default: () => [] })
const emit = defineEmits<{ open: [node: TreeNode] }>()

const rows = computed(() => {
  const out: { node: TreeNode; depth: number }[] = []
  const walk = (list: TreeNode[], depth: number) => {
    for (const n of list) {
      out.push({ node: n, depth })
      if (n.children && expanded.value.includes(n.id)) walk(n.children, depth + 1)
    }
  }
  walk(props.nodes, 0)
  return out
})

function toggle(id: string, force?: boolean) {
  const isOpen = expanded.value.includes(id)
  const next = force ?? !isOpen
  if (next && !isOpen) expanded.value = [...expanded.value, id]
  if (!next && isOpen) expanded.value = expanded.value.filter((x) => x !== id)
}
function activate(node: TreeNode) {
  selected.value = node.id
  if (node.children) toggle(node.id)
  else emit('open', node)
}
function onKey(e: KeyboardEvent) {
  const i = rows.value.findIndex((r) => r.node.id === selected.value)
  const row = rows.value[i]
  const move = (j: number) => {
    const r = rows.value[Math.max(0, Math.min(rows.value.length - 1, j))]
    if (r) selected.value = r.node.id
  }
  if (e.key === 'ArrowDown') move(i + 1)
  else if (e.key === 'ArrowUp') move(i - 1)
  else if (e.key === 'ArrowRight' && row?.node.children) toggle(row.node.id, true)
  else if (e.key === 'ArrowLeft' && row?.node.children) toggle(row.node.id, false)
  else if (e.key === 'Enter' && row) activate(row.node)
  else return
  e.preventDefault()
}
</script>

<template>
  <TransitionGroup tag="ul" name="au-tree" class="au-tree" role="tree" :aria-label="label" tabindex="0" @keydown="onKey">
    <li
      v-for="{ node, depth } in rows"
      :key="node.id"
      class="au-tree__row"
      role="treeitem"
      :aria-level="depth + 1"
      :aria-expanded="node.children ? expanded.includes(node.id) : undefined"
      :aria-selected="selected === node.id"
      :data-selected="selected === node.id || undefined"
      :style="{ paddingLeft: `${6 + depth * 18}px` }"
      @click="activate(node)"
    >
      <AuIcon v-if="node.children" :name="expanded.includes(node.id) ? 'chevron-down' : 'chevron-right'" :size="14" class="au-tree__chev" />
      <span v-else class="au-tree__chev" />
      <slot name="prepend" :item="node" :depth="depth" :is-open="expanded.includes(node.id)" :is-selected="selected === node.id">
        <AuIcon :name="node.icon ?? (node.children ? 'folder' : 'file')" class="au-tree__icon" />
      </slot>
      <span class="au-tree__label" :class="{ 'au-tree__label--muted': node.muted }">
        <slot name="title" :item="node" :depth="depth" :is-open="expanded.includes(node.id)" :is-selected="selected === node.id">{{ node.label }}</slot>
      </span>
      <slot name="append" :item="node" :depth="depth" :is-open="expanded.includes(node.id)" :is-selected="selected === node.id">
        <span v-if="node.hint" class="au-tree__hint">{{ node.hint }}</span>
      </slot>
    </li>
  </TransitionGroup>
</template>

<style>
.au-tree { list-style: none; margin: 0; padding: 2px 0; outline: none; }
.au-tree__row { display: flex; align-items: center; gap: 4px; height: var(--au-row); padding-right: 8px; border-radius: var(--au-radius-md); white-space: nowrap; cursor: default; user-select: none; }
.au-tree__row:hover { background: var(--au-bg-hover); }
.au-tree__row[data-selected] { background: var(--au-bg-selected-inactive); }
.au-tree:focus-visible .au-tree__row[data-selected],
.au-tree:focus .au-tree__row[data-selected] { background: var(--au-bg-selected); }
.au-tree__chev { width: 14px; flex: none; color: var(--au-icon); }
.au-tree__icon { color: var(--au-icon); }
.au-tree__label { overflow: hidden; text-overflow: ellipsis; }
.au-tree__label--muted { color: var(--au-warning); }
.au-tree__hint { margin-left: 8px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
</style>
