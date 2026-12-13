import type { IconName } from './icons'

/** Entrada de menú usada por AuMenu y AuContextMenu. */
export type MenuEntry =
  | { type?: 'item'; label: string; icon?: IconName; shortcut?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void; children?: MenuEntry[] }
  | { type: 'separator' }
  | { type: 'label'; label: string }
  | { type: 'checkbox'; label: string; checked: boolean; disabled?: boolean; onToggle?: (v: boolean) => void }
