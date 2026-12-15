import { createRouter, createWebHashHistory, type RouteRecordRaw, type RouteComponent } from 'vue-router'
import type { IconName } from '../components'

export interface DocRoute { path: string; title: string; icon?: IconName; component: () => Promise<unknown>; bare?: boolean }

export const sections: { title: string; routes: DocRoute[] }[] = [
  {
    title: 'Fundamentos',
    routes: [
      { path: '/', title: 'Introducción', icon: 'home', component: () => import('./pages/foundations/Overview.vue') },
      { path: '/temas', title: 'Temas', icon: 'layers', component: () => import('./pages/foundations/Themes.vue') },
      { path: '/movimiento', title: 'Movimiento', icon: 'zap', component: () => import('./pages/foundations/Motion.vue') },
      { path: '/colores', title: 'Color', icon: 'palette', component: () => import('./pages/foundations/Colors.vue') },
      { path: '/tipografia', title: 'Tipografía', icon: 'type', component: () => import('./pages/foundations/Typography.vue') },
      { path: '/espaciado', title: 'Espaciado y forma', icon: 'ruler', component: () => import('./pages/foundations/Spacing.vue') },
      { path: '/layout', title: 'Layout y rejilla', icon: 'grid', component: () => import('./pages/foundations/Layout.vue') },
      { path: '/iconos', title: 'Iconos', icon: 'star', component: () => import('./pages/foundations/Icons.vue') },
    ],
  },
  {
    title: 'Componentes',
    routes: [
      { path: '/botones', title: 'Botones', component: () => import('./pages/components/Buttons.vue') },
      { path: '/campos', title: 'Campos de texto', component: () => import('./pages/components/Inputs.vue') },
      { path: '/seleccion', title: 'Select y combobox', component: () => import('./pages/components/Selection.vue') },
      { path: '/controles', title: 'Controles', component: () => import('./pages/components/Controls.vue') },
      { path: '/formularios', title: 'Formularios', component: () => import('./pages/components/Forms.vue') },
      { path: '/menus', title: 'Menús', component: () => import('./pages/components/Menus.vue') },
      { path: '/overlays', title: 'Diálogos y paneles', component: () => import('./pages/components/Overlays.vue') },
      { path: '/feedback', title: 'Feedback', component: () => import('./pages/components/Feedback.vue') },
      { path: '/navegacion', title: 'Navegación', component: () => import('./pages/components/Navigation.vue') },
      { path: '/tablas', title: 'Tablas', component: () => import('./pages/components/DataTables.vue') },
      { path: '/arboles', title: 'Árboles y propiedades', component: () => import('./pages/components/DataDisplay.vue') },
      { path: '/presentacion', title: 'Tarjetas y avatares', component: () => import('./pages/components/Display.vue') },
      { path: '/graficos', title: 'Gráficos y KPI', component: () => import('./pages/components/Charts.vue') },
    ],
  },
  {
    title: 'Patrones',
    routes: [
      { path: '/patrones/chat', title: 'Chat', component: () => import('./pages/patterns/Chat.vue') },
    ],
  },
  {
    title: 'Plantillas',
    routes: [
      { path: '/plantillas/dashboard', title: 'Dashboard', icon: 'grid', bare: true, component: () => import('./pages/templates/Dashboard.vue') },
      { path: '/plantillas/usuarios', title: 'Gestión de usuarios', icon: 'users', bare: true, component: () => import('./pages/templates/Crud.vue') },
      { path: '/plantillas/ajustes', title: 'Ajustes', icon: 'settings', bare: true, component: () => import('./pages/templates/Settings.vue') },
      { path: '/plantillas/kanban', title: 'Tablero kanban', icon: 'layers', bare: true, component: () => import('./pages/templates/Kanban.vue') },
      { path: '/plantillas/asistente', title: 'Asistente de alta', icon: 'zap', bare: true, component: () => import('./pages/templates/Wizard.vue') },
      { path: '/plantillas/login', title: 'Inicio de sesión', icon: 'lock', bare: true, component: () => import('./pages/templates/Login.vue') },
      { path: '/plantillas/ide', title: 'Herramienta tipo IDE', icon: 'terminal', bare: true, component: () => import('./pages/templates/Ide.vue') },
    ],
  },
]

const routes: RouteRecordRaw[] = sections.flatMap((s) =>
  s.routes.map((r) => ({ path: r.path, component: r.component as RouteComponent, meta: { title: r.title, bare: !!r.bare } })),
)
routes.push({ path: '/:pathMatch(.*)*', redirect: '/' })

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = `${(to.meta.title as string) ?? 'Inicio'} · Aura Design System`
})
