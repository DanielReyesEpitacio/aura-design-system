<script setup lang="ts">
import { ref } from 'vue'
import AuIcon from '../../../components/AuIcon.vue'
import type { IconName } from '../../../components/icons'

interface Node { id: string; name: string; icon?: IconName; children?: Node[]; muted?: boolean }

const tree: Node[] = [
  {
    id: 'root', name: 'aura-ui', children: [
      { id: 'src', name: 'src', children: [
        { id: 'components', name: 'components', children: [
          { id: 'AuButton', name: 'AuButton.vue' },
          { id: 'AuSelect', name: 'AuSelect.vue' },
          { id: 'AuTabs', name: 'AuTabs.vue' },
          { id: 'AuDialog', name: 'AuDialog.vue' },
        ] },
        { id: 'styles', name: 'styles', children: [
          { id: 'tokens', name: 'tokens.css' },
          { id: 'base', name: 'base.css' },
        ] },
        { id: 'main', name: 'main.ts' },
      ] },
      { id: 'nm', name: 'node_modules', muted: true, children: [] },
      { id: 'pkg', name: 'package.json' },
    ],
  },
]

const open = ref(new Set(['root', 'src', 'components']))
const selected = ref('AuButton')

function toggle(id: string) {
  open.value.has(id) ? open.value.delete(id) : open.value.add(id)
}

function flatten(nodes: Node[], depth = 0): { node: Node; depth: number }[] {
  return nodes.flatMap((n) => [
    { node: n, depth },
    ...(n.children && open.value.has(n.id) ? flatten(n.children, depth + 1) : []),
  ])
}
</script>

<template>
  <ul class="tree" role="tree" aria-label="Proyecto">
    <li
      v-for="{ node, depth } in flatten(tree)"
      :key="node.id"
      class="tree__row"
      role="treeitem"
      :aria-expanded="node.children ? open.has(node.id) : undefined"
      :aria-selected="selected === node.id"
      :data-selected="selected === node.id || undefined"
      :style="{ paddingLeft: `${8 + depth * 18}px` }"
      @click="node.children ? toggle(node.id) : (selected = node.id)"
    >
      <AuIcon
        v-if="node.children"
        :name="open.has(node.id) ? 'chevron-down' : 'chevron-right'"
        :size="14"
        class="tree__chevron"
      />
      <span v-else class="tree__chevron" />
      <AuIcon :name="node.children ? 'folder' : 'file'" class="tree__icon" :class="{ 'tree__icon--folder': node.children }" />
      <span :class="{ tree__muted: node.muted }">{{ node.name }}</span>
    </li>
  </ul>
</template>

<style scoped>
.tree { list-style: none; margin: 0; padding: 4px 0; }
.tree__row {
  display: flex;
  align-items: center;
  gap: 4px;
  height: var(--au-row);
  padding-right: 8px;
  margin: 0 6px;
  border-radius: var(--au-radius-md);
  white-space: nowrap;
  cursor: default;
}
.tree__row:hover { background: var(--au-bg-hover); }
.tree__row[data-selected] { background: var(--au-bg-selected); }
.tree__chevron { width: 14px; color: var(--au-icon); }
.tree__icon { color: var(--au-icon); }
.tree__icon--folder { color: #8f9bb3; }
.tree__muted { color: var(--au-warning); }
</style>
