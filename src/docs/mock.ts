// Datos de ejemplo para la documentación y las plantillas (ficticios).

export const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

export const revenue = {
  actual: [42, 48, 51, 49, 58, 63, 61, 70, 74, 79, 86, 94].map((v) => v * 1000),
  previous: [38, 40, 44, 45, 47, 50, 52, 55, 57, 60, 64, 69].map((v) => v * 1000),
}

export const signupsByChannel = {
  labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  series: [
    { name: 'Orgánico', data: [120, 132, 101, 134, 190, 80, 70] },
    { name: 'Campañas', data: [60, 72, 81, 64, 90, 40, 30] },
    { name: 'Referidos', data: [20, 32, 21, 34, 30, 22, 18] },
  ],
}

export const plans = [
  { label: 'Empresa', value: 412 },
  { label: 'Equipo', value: 958 },
  { label: 'Pro', value: 1530 },
  { label: 'Gratis', value: 2210 },
]

export type Role = 'Admin' | 'Editor' | 'Lector'
export type Status = 'Activo' | 'Invitado' | 'Suspendido'
export interface User { id: number; name: string; email: string; role: Role; status: Status; team: string; lastSeen: string; projects: number }

const first = ['Ana', 'Luis', 'María', 'Jorge', 'Lucía', 'Pablo', 'Sofía', 'Diego', 'Elena', 'Carlos', 'Paula', 'Andrés', 'Valeria', 'Tomás', 'Camila', 'Raúl', 'Irene', 'Mateo', 'Julia', 'Hugo', 'Daniela', 'Óscar', 'Carmen', 'Iván']
const last = ['García', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Gómez', 'Ruiz', 'Díaz', 'Moreno', 'Álvarez', 'Romero', 'Navarro']
const teams = ['Plataforma', 'Producto', 'Datos', 'Diseño', 'Soporte']
const roles: Role[] = ['Admin', 'Editor', 'Lector', 'Editor', 'Lector']
const statuses: Status[] = ['Activo', 'Activo', 'Activo', 'Invitado', 'Suspendido']
const seen = ['Hace 2 min', 'Hace 1 h', 'Ayer', 'Hace 3 días', 'Hace 1 semana', 'Nunca']

export const users: User[] = first.map((f, i) => {
  const l = last[(i * 5) % last.length]!
  return {
    id: 1000 + i,
    name: `${f} ${l}`,
    email: `${f}.${l}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + '@ejemplo.com',
    role: roles[i % roles.length]!,
    status: statuses[(i * 3) % statuses.length]!,
    team: teams[i % teams.length]!,
    lastSeen: seen[(i * 7) % seen.length]!,
    projects: (i * 7) % 13,
  }
})

export const orders = Array.from({ length: 8 }, (_, i) => ({
  id: `PED-${(4821 + i * 37).toString()}`,
  customer: users[(i * 3) % users.length]!.name,
  date: `${(28 - i * 3 + 30) % 28 + 1} nov 2026`,
  total: [1290, 349.9, 2450, 89, 760, 1825.5, 120, 3400][i]!,
  status: (['Pagado', 'Pendiente', 'Pagado', 'Reembolsado', 'Pagado', 'Fallido', 'Pendiente', 'Pagado'] as const)[i]!,
}))

export const services = [
  { name: 'API pública', region: 'eu-west', latency: 112, uptime: 99.98, status: 'ok' as const, trend: [120, 118, 125, 110, 115, 108, 112] },
  { name: 'Autenticación', region: 'eu-west', latency: 64, uptime: 99.99, status: 'ok' as const, trend: [60, 62, 61, 66, 63, 65, 64] },
  { name: 'Pagos', region: 'us-east', latency: 340, uptime: 99.2, status: 'warning' as const, trend: [200, 220, 260, 300, 310, 330, 340] },
  { name: 'Búsqueda', region: 'eu-west', latency: 88, uptime: 99.95, status: 'ok' as const, trend: [95, 92, 90, 89, 91, 87, 88] },
  { name: 'Notificaciones', region: 'us-east', latency: 0, uptime: 97.1, status: 'down' as const, trend: [80, 82, 85, 90, 140, 400, 0] },
]

export const activity = [
  { who: 'Lucía Ruiz', what: 'desplegó', target: 'api@2.14.0', when: 'Hace 4 min', icon: 'zap' as const },
  { who: 'Diego Moreno', what: 'abrió la incidencia', target: '#482 Latencia en pagos', when: 'Hace 18 min', icon: 'warning' as const },
  { who: 'Ana García', what: 'invitó a', target: 'hugo.romero@ejemplo.com', when: 'Hace 1 h', icon: 'mail' as const },
  { who: 'Pablo Díaz', what: 'actualizó el plan de', target: 'Acme S.L.', when: 'Hace 2 h', icon: 'card' as const },
  { who: 'Sistema', what: 'completó la copia de seguridad de', target: 'db-principal', when: 'Hace 5 h', icon: 'database' as const },
]

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done'
export interface Task { id: number; title: string; status: TaskStatus; tag: string; tagColor: string; assignee: string; due?: string; points: number; priority: 'alta' | 'media' | 'baja' }
export const tasks: Task[] = [
  { id: 1, title: 'Diseñar flujo de invitaciones', status: 'todo', tag: 'Diseño', tagColor: 'var(--au-chart-5)', assignee: 'Sofía Gómez', due: '12 dic', points: 3, priority: 'media' },
  { id: 2, title: 'Migrar tokens a variables CSS', status: 'doing', tag: 'Frontend', tagColor: 'var(--au-chart-1)', assignee: 'Luis Martínez', due: '9 dic', points: 5, priority: 'alta' },
  { id: 3, title: 'Endpoint de exportación CSV', status: 'todo', tag: 'Backend', tagColor: 'var(--au-chart-3)', assignee: 'Jorge Pérez', points: 2, priority: 'baja' },
  { id: 4, title: 'Tabla con selección múltiple', status: 'review', tag: 'Frontend', tagColor: 'var(--au-chart-1)', assignee: 'Elena Álvarez', due: '8 dic', points: 3, priority: 'media' },
  { id: 5, title: 'Alertas de latencia en pagos', status: 'doing', tag: 'Infra', tagColor: 'var(--au-chart-2)', assignee: 'Diego Moreno', due: 'Hoy', points: 8, priority: 'alta' },
  { id: 6, title: 'Documentar componentes de formulario', status: 'done', tag: 'Docs', tagColor: 'var(--au-chart-4)', assignee: 'Ana García', points: 2, priority: 'baja' },
  { id: 7, title: 'Modo oscuro en gráficos', status: 'done', tag: 'Frontend', tagColor: 'var(--au-chart-1)', assignee: 'Lucía Ruiz', points: 3, priority: 'media' },
  { id: 8, title: 'Auditoría de accesibilidad', status: 'todo', tag: 'Diseño', tagColor: 'var(--au-chart-5)', assignee: 'Carlos Romero', due: '20 dic', points: 5, priority: 'media' },
]

export const projectTree = [
  {
    id: 'src', label: 'src', children: [
      { id: 'components', label: 'components', children: [
        { id: 'AuButton', label: 'AuButton.vue' },
        { id: 'AuTable', label: 'AuTable.vue', hint: 'modificado' },
        { id: 'AuSelect', label: 'AuSelect.vue' },
      ] },
      { id: 'styles', label: 'styles', children: [
        { id: 'tokens', label: 'tokens.css' },
        { id: 'base', label: 'base.css' },
      ] },
      { id: 'main', label: 'main.ts' },
    ],
  },
  { id: 'nm', label: 'node_modules', muted: true, children: [] },
  { id: 'pkg', label: 'package.json', icon: 'file-text' as const },
]

export const eur = (v: number) => v.toLocaleString('es', { style: 'currency', currency: 'EUR', maximumFractionDigits: v % 1 ? 2 : 0 })
export const keur = (v: number) => `${(v / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} k€`
