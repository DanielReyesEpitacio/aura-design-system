# Aura Design System

Sistema de diseño completo para herramientas internas y aplicaciones de producto, inspirado en la estética de los IDE modernos y construido sobre las primitivas sin estilo de [`@vuetify/v0`](https://www.npmjs.com/package/@vuetify/v0). Prefijo **AU**: componentes `AuButton`, clases `au-*` y variables `--au-*`.

- **Lógica y accesibilidad**: las aporta v0 (roles ARIA, teclado, foco, estados).
- **Aspecto**: lo aporta Aura, sólo con CSS y variables de diseño.
- **Temas como plugin**: claro y oscuro de serie, modo sistema, temas propios con herencia y cambio en tiempo de ejecución.

## Instalación

```powershell
pnpm add @quetzalcoders/aura-design-system
```

Necesita **Vue 3.5+** (`vue` es dependencia *peer*). `@vuetify/v0` y las fuentes se instalan solas.

```ts
// main.ts
import { createApp } from 'vue'
import { createAura } from '@quetzalcoders/aura-design-system'
import '@quetzalcoders/aura-design-system/style.css'   // estilos, tokens y animaciones
import '@quetzalcoders/aura-design-system/fonts.css'   // opcional: Inter y JetBrains Mono (si no, usa las del sistema)
import App from './App.vue'

createApp(App).use(createAura()).mount('#app')
```

`createAura()` **registra todos los componentes globalmente**, así que se usan en cualquier plantilla sin importarlos, con autocompletado y comprobación de props incluidos:

```vue
<template>
  <AuTextField v-model="name" label="Nombre" :rules="[v => !!v || 'Obligatorio']" />
  <AuButton color="primary">Guardar</AuButton>   <!-- o <au-button> -->
</template>
```

Para controlar qué se registra:

```ts
createAura({ components: false })                          // ninguno: impórtalos tú donde los uses
createAura({ components: ['AuButton', 'AuTextField'] })   // sólo esos
```

Importarlos a mano sigue funcionando: `import { AuButton } from '@quetzalcoders/aura-design-system'`.

`vue-router` es opcional: si la app lo tiene, `AuNav` usa `RouterLink` para los `to`; si no, enlaces normales.

## Desarrollo de la librería

```powershell
pnpm install
pnpm dev          # documentación en http://localhost:5173
pnpm build        # librería en dist/ (JS, style.css, fonts.css y tipos)
pnpm build:docs   # web de documentación en dist-docs/
```

### Publicar en npm

1. El paquete se publica como `@quetzalcoders/aura-design-system`. El *scope* (`@quetzalcoders`) tiene que ser tu usuario u organización de npm: cámbialo en `package.json` si es otro.
2. Sube la versión con `pnpm version patch` (o `minor` / `major`).
3. Revisa el contenido con `pnpm pack --dry-run`.
4. Publica con `pnpm publish --access public` (los paquetes con *scope* son privados si no pones `--access public`). `prepublishOnly` compila y comprueba los tipos antes de subir.

## Qué incluye

| Bloque | Contenido |
|---|---|
| Fundamentos | Color (superficies, texto, estados, sintaxis, paleta de gráficos validada para daltonismo), tipografía, espaciado y forma, ~80 iconos |
| 50+ componentes | Ver la tabla de abajo |
| Documentación | 17 páginas con ejemplos interactivos, código copiable y guía de «sí / no» |
| Plantillas | Dashboard, gestión de usuarios (CRUD), ajustes, tablero kanban, asistente de alta, inicio de sesión con 2FA y herramienta tipo IDE |

## Componentes

| Categoría | Componentes |
|---|---|
| Layout y rejilla | `AuApp`, `AuLayout`, `AuMain`, `AuAppBar`, `AuAppBarNavIcon`, `AuAppBarTitle`, `AuFooter`, `AuContainer`, `AuRow`, `AuCol`, `AuSpacer` |
| Básicos | `AuButton`, `AuIconBtn` (conmutable con `v-model:active`), `AuIcon`, `AuBadge`, `AuTag`, `AuKbd`, `AuDivider`, `AuAvatar`, `AuAvatarGroup`, `AuCard` (+ `AuCardItem`, `AuCardTitle`, `AuCardSubtitle`, `AuCardText`, `AuCardActions`), `AuVideo` |
| Formularios | `AuForm`, `AuFormField`, `AuTextField`, `AuTextarea`, `AuNumberField`, `AuSelect`, `AuCombobox`, `AuCheckbox`, `AuCheckboxBtn` (casilla sola), `AuSwitch`, `AuRadioGroup`, `AuSegmented`, `AuSlider`, `AuRating`, `AuOtp`, `AuFileDrop` |
| Overlays | `AuTooltip`, `AuPopover`, `AuMenu`, `AuContextMenu`, `AuDialog`, `AuAlertDialog`, `AuDrawer` (panel modal de detalle), `useToast` + `AuToaster` |
| Navegación | `AuNavDrawer` (rail, expand-on-hover, temporal automático en móvil), `useDisplay`, `AuTabs`, `AuNav`, `AuBreadcrumbs`, `AuPagination`, `AuStepper` / `AuStepperVertical` (con contenido por paso y acciones), `AuPageHeader`, `AuCommandPalette` (paleta de comandos con atajo de teclado) |
| Feedback | `AuBanner`, `AuProgress`, `AuProgressCircle`, `AuSpinner`, `AuSkeleton`, `AuEmptyState`, `AuPullToRefresh` |
| Tablas | `AuTable` (tabla HTML con estilo), `AuDataTable` (orden, búsqueda, selección, expandir, agrupar y paginar en cliente), `AuDataTableServer` (paginación en el backend con `items-length` + `@update:options`), `AuDataTableVirtual` (miles de filas: solo dibuja las visibles) |
| Datos | `AuTree`, `AuAccordion`, `AuProperties` |
| Gráficos | `AuStat`, `AuLineChart`, `AuBarChart` (agrupadas/apiladas), `AuDonut` (anillo o tarta con `inner-cut`, `gap`, `rounded`, leyenda ocultable), `AuSparkline` — leyenda, tooltip y vista de tabla en todos |
| Patrones · Chat | `AuChat`, `AuChatHeader`, `AuChatMessage`, `AuChatDivider`, `AuChatTyping`, `AuChatReply`, `AuChatReactions`, `AuChatAttachment`, `AuChatComposer`, `AuChatListItem` — solo presentación: reciben props y emiten eventos, sin lógica de chat |

## Layout y rejilla

Componentes de layout (`AuApp`, `AuMain`, `AuAppBar`, `AuNavDrawer`, `AuFooter`) y rejilla (`AuContainer`, `AuRow`, `AuCol`):

```vue
<AuApp>
  <AuAppBar title="Acme Cloud">
    <template #prepend><AuAppBarNavIcon @click="drawer = !drawer" /></template>
  </AuAppBar>
  <AuNavDrawer v-model="drawer" v-model:rail="rail" expand-on-hover>…</AuNavDrawer>
  <AuMain>
    <AuContainer>
      <AuRow>
        <AuCol cols="12" md="6" lg="4">…</AuCol>
      </AuRow>
    </AuContainer>
  </AuMain>
  <AuFooter app>…</AuFooter>
</AuApp>
```

- **Layout**: `AuAppBar`, `AuNavDrawer` y `AuFooter app` ocupan un borde cada uno, por orden de aparición (o de la prop `order`): el primero se queda el borde completo y los siguientes se colocan en el hueco. `AuMain` recibe el espacio restante como padding, animado al plegar o mostrar el cajón. `AuMain scrollable` hace el scroll dentro en vez de en la ventana; `AuLayout` monta lo mismo dentro de un contenedor.
- **Rejilla**: 12 columnas en flex. `cols` y `sm`/`md`/`lg`/`xl`/`xxl` (número, `'auto'` o `true`), `offset-*`, `order-*` (`first`/`last`), `align-self`; la fila tiene `align-*`, `justify-*`, `align-content-*`, `dense` y `no-gutters`. Los puntos de corte son los de `useDisplay`.
- **Tokens**: `--au-grid-gutter` (8px), `--au-grid-gutter-dense` (4px) y `--au-container-padding` (16px).

`AuDrawer` sigue siendo el panel modal de detalle; el cajón de navegación de la app es `AuNavDrawer`.

## Color y variante

`color` y `variant` son props distintas:

- **`color`**: qué significa. `primary` (el acento del tema), `success`, `info`, `warning`, `error`, `neutral`, un color propio definido en el tema (`secondary`, `brand`…) o cualquier color CSS (`#7c5cff`, `var(--marca)`).
- **`variant`**: cómo se pinta. `flat` (relleno), `elevated` (relleno con sombra), `tonal` (fondo suave), `outlined` (borde), `text` (sin fondo hasta el hover) y `plain` (atenuado).

```vue
<AuButton color="primary">Guardar</AuButton>           <!-- flat por defecto -->
<AuButton color="error" variant="tonal">Eliminar</AuButton>
<AuButton variant="text" icon="settings" />           <!-- barra de herramientas -->
<AuBadge color="success">Activo</AuBadge>             <!-- tonal por defecto -->
<AuBanner type="warning" variant="outlined">…</AuBanner>
<AuProgress color="error" :model-value="96" />
```

### Colores propios

Define tus colores con nombre en el plugin, uno por tema, y úsalos por nombre en cualquier componente. Cambian solos con el tema y el texto encima se calcula para que se lea (o fíjalo con `onBrand`). Los temas que heredan de `light` o `dark` también los heredan.

```ts
createAura({
  theme: {
    themes: {
      light: { colors: { secondary: '#d6336c', brand: '#0f9d8a' } },
      dark: { colors: { secondary: '#f06595', brand: '#38c9b4' } },
    },
  },
})

// Opcional: autocompletado de color="…" y de `colors` en el editor.
declare module '@quetzalcoders/aura-design-system' {
  interface AuraThemeColors {
    secondary: string
    brand: string
  }
}
```

```vue
<AuButton color="secondary">Secundario</AuButton>
<AuTag color="brand">Nuevo</AuTag>
<AuTimelineItem dot-color="brand">Publicado</AuTimelineItem>
```

Cada color se publica como variable CSS (`--au-brand`, `--au-on-brand`) para tus propios estilos, y `useColorValue()` lo convierte en un valor CSS desde código (`'brand'` → `var(--au-brand)`).

`AuBanner`, `AuAlertDialog` y los toasts usan `type` (`info`, `success`, `warning`, `error`), que pone a la vez el icono y el color.

## Slots

Se personaliza con slots. Si no usas un slot, se pinta el contenido por defecto.

| Componente | Slots |
|---|---|
| **Datos** | |
| `AuDataTable` / `AuDataTableServer` / `AuDataTableVirtual` | `top`, `bottom`, `headers`, `header.<key>`, `item`, `item.<key>`, `item.data-table-select`, `item.data-table-expand`, `expanded-row`, `group-header`, `body.prepend`, `body.append`, `no-data`, `loading`, `footer.prepend`, `tfoot` |
| `AuTable` | `default` (tu `thead`/`tbody`/`tfoot`), `top`, `bottom`, `wrapper` |
| `AuTree` | `prepend`, `title`, `append` |
| `AuProperties` | `label`, `value`, `label-<key>`, `value-<key>` |
| `AuStat` | `prepend`, `title`, `actions`, `value`, `append` (sparkline), `delta`, `details` |
| `AuBarChart` / `AuLineChart` | `title`, `legend`, `legend-item`, `actions`, `table`, `tooltip` (`label`, `index`, `values`) |
| **Botones y formularios** | |
| `AuButton` | `default`, `prepend`, `append`, `loader` |
| `AuSegmented` | `item` (`item`, `selected`), `prepend`, `title` |
| `AuTextField` | `label`, `prepend`, `prepend-inner`, `append-inner`, `append`, `details` |
| `AuTextarea` | `label`, `details`, `counter` |
| `AuNumberField` | `label`, `prepend-inner`, `append-inner`, `increment`, `decrement`, `details` |
| `AuSelect` | `label`, `prepend-inner`, `selection`, `append-inner`, `prepend-item`, `item`, `item-title`, `no-data`, `append-item`, `details` |
| `AuCombobox` | `label`, `prepend-inner`, `chip`, `selection`, `append-inner`, `prepend-item`, `item`, `item-title`, `no-data`, `append-item`, `details` |
| `AuCheckbox` | `prepend`, `input`, `label`, `append` |
| `AuSwitch` | `prepend`, `track`, `thumb`, `label`, `append` |
| `AuRadioGroup` | `label`, `item`, `input` |
| `AuSlider` | `label`, `prepend`, `append`, `value`, `thumb-label`, `tick-label`, `details` |
| `AuRating` | `item`, `item-label` |
| `AuOtp` | `separator` |
| `AuFileDrop` | `default` (`isOver`, `open`), `prepend`, `title`, `details`, `item` |
| `AuFormField` | `label`, `default`, `details` |
| **Layout** | |
| `AuAppBar` | `prepend`, `title`, `default`, `append`, `extension` |
| `AuMain` / `AuApp` / `AuLayout` / `AuContainer` / `AuRow` / `AuCol` / `AuFooter` | `default` |
| **Navegación** | |
| `AuNav` | `subheader`, `prepend`, `title`, `append` |
| `AuNavDrawer` | `prepend`, `default`, `append` (con `rail`, `temporary`, `toggle`, `toggleRail`) |
| `AuTabs` | `tab`, `<value>` (panel), `actions` |
| `AuBreadcrumbs` | `item`, `prepend`, `title`, `divider` |
| `AuPagination` | `prev`, `next`, `item` |
| `AuStepper` | `item`, `icon`, `title`, `subtitle`, `divider` (con `step`, `index`, `state`) |
| `AuPageHeader` | `breadcrumbs`, `prepend`, `title`, `subtitle`, `append`/`actions`, `default` |
| `AuMenu` / `AuContextMenu` | `activator`, `default` (lista propia), `item`, `prepend`, `title`, `append`, `subheader`, `divider` |
| **Contenedores y feedback** | |
| `AuCard` | `header`, `prepend`, `title`, `subtitle`, `append`/`actions`, `text`/`default`, `footer` |
| `AuAccordion` | `title`, `actions` (icono), `text`, `<value>` (contenido) |
| `AuDialog` | `activator`, `header`, `prepend`, `title`, `append`, `close`, `text`/`default`, `actions`/`footer` |
| `AuDrawer` | `prepend`, `title`, `append`, `header-actions`, `close`, `default`, `actions`/`footer` |
| `AuAlertDialog` | `prepend`, `title`, `default`, `actions` (`confirm`, `cancel`) |
| `AuPopover` | `activator`, `title`, `default` |
| `AuTooltip` | `activator` + `default` (contenido), o `default` (destino) + `content` |
| `AuBanner` | `prepend`, `title`, `text`/`default`, `append`/`actions`, `close` |
| `AuToaster` | `item`, `prepend`, `title`, `text`, `actions`, `close` |
| `AuEmptyState` | `media`, `title`, `text`, `actions`/`default` |
| `AuProgress` | `label`, `value`, `default` |
| `AuSkeleton` | `default` (con `loading`) |
| `AuAvatar` / `AuAvatarGroup` | `default` (`initials`), `badge` / `item`, `more` |
| `AuTag` | `filter`, `prepend`, `default`, `append`, `close` |

## Temas

Se registran al instalar el plugin y se cambian en caliente.

```ts
import { createApp } from 'vue'
import { createAura } from '@quetzalcoders/aura-design-system'

createApp(App).use(createAura({
  theme: {
    defaultTheme: 'system',              // 'light' | 'dark' | 'system' | cualquier tema
    themes: {
      marca: { label: 'Mi marca', colors: { accent: '#7c5cff' } },   // hereda de light
      noche: { dark: true, colors: { accent: '#38bdf8', bgCanvas: '#0b1120' } },
      light: { colors: { accent: '#e0115f' } },                     // retocar los de serie
    },
  },
})).mount('#app')
```

- Un tema solo define lo que cambia: hereda de `light` (o de `dark` con `dark: true`, o del que indique `extends`).
- Si das `accent`, se derivan solos hover, pulsado, selección, foco, enlaces, info y el texto sobre acento.
- `variables` acepta cualquier otra variable: `{ 'radius-md': '6px' }` → `--au-radius-md`.
- `useTheme()` → `name`, `preference`, `current`, `isDark`, `names`, `change()`, `toggle()`, `cycle()`, `define()`, `remove()`.
- `<AuThemeProvider theme="dark">` aplica un tema solo a su contenido (se pueden anidar).
- La elección se guarda en `localStorage` (`storageKey`, o `false` para no guardarla).

## Valores por defecto

Fija el aspecto de cada componente para toda la app en `createAura({ defaults })`, sin repetir props en cada plantilla. Así un tema puede decidir también formas y variantes, no solo colores.

```ts
createAura({
  defaults: {
    global: { rounded: 'lg' },                         // cualquier componente que tenga la prop
    AuButton: { variant: 'tonal', color: 'primary' },
    AuTabs: { color: 'primary', sliderColor: 'primary' },
    AuSegmented: { color: 'primary', baseColor: 'neutral' },
    AuCard: { AuButton: { variant: 'text' } },        // solo los AuButton dentro de un AuCard
  },
})
```

Para una sola zona, `AuDefaultsProvider` (se suma a los del plugin):

```vue
<AuDefaultsProvider :defaults="{ AuButton: { variant: 'outlined', size: 'sm' } }">
  <AuButton>Outlined y pequeño</AuButton>
</AuDefaultsProvider>
```

Prioridad: lo escrito en la plantilla › los defaults del componente (el más cercano: provider o anidado en un padre) › `global` › el valor de fábrica. Los grupos (`AuButtonGroup`, `AuTagGroup`, `AuBottomNavigation`) ganan a los defaults pero no a una prop escrita. Las props se autocompletan y se comprueban con TypeScript. No se pueden fijar así las props que son funciones (`custom-filter`…).

## Patrones: chat

Piezas para montar un chat, un hilo de comentarios o un asistente. **No tienen lógica**: no guardan mensajes ni envían nada. Les pasas lo que tienen que pintar y escuchas sus eventos.

```vue
<AuChat height="480">
  <template #header><AuChatHeader title="Ana López" status="online" /></template>
  <AuChatDivider text="Hoy" />
  <AuChatMessage v-for="(m, i) in mensajes" :key="m.id" v-bind="m" :grouped="i > 0 && mensajes[i - 1].name === m.name" />
  <AuChatTyping v-if="escribiendo" :names="['Ana']" />
  <template #footer>
    <AuChatComposer v-model="texto" @submit="(t) => { tuApi.enviar(t); texto = '' }" @attach="elegirArchivo" />
  </template>
</AuChat>
```

Están hechos con los componentes de siempre (`AuSheet`, `AuToolbar`, `AuListItem`, `AuAvatar`, `AuBadge`, `AuTag`, `AuDivider`, `AuImg`, `AuProgress`, `AuTextarea`, `AuIconBtn`), así que heredan tema, densidad y defaults. La lista de conversaciones va dentro de un `AuList` y las cajas de alrededor son `AuCard`, `AuRow` y `AuCol`: no necesitas clases propias.

`AuChat` solo mantiene el scroll abajo cuando llega contenido (si ya estabas abajo). Estados de envío (`status`), citas (`#reply` + `AuChatReply`), adjuntos (`AuChatAttachment`) y reacciones (`AuChatReactions`, emite `toggle`) se controlan desde fuera.

## Idioma

Los textos de los componentes (tablas, paleta de comandos, vídeo, date picker…), las fechas y los números siguen el idioma de la app. Español por defecto; trae también inglés.

```ts
const aura = createAura({
  locale: {
    locale: 'es',
    messages: { fr: { noData: 'Aucune donnée', rowsPerPage: 'Lignes par page' } },
  },
})
aura.locale.current.value = 'en'          // cambia en caliente (o useLocale().current en un componente)
```

Para una zona, `AuLocaleProvider` (también cambia a derecha-izquierda en `ar`, `he`, `fa`, `ur`):

```vue
<AuLocaleProvider locale="en"><AuDatePicker v-model="fecha" /></AuLocaleProvider>
```

`useLocale()` da `t(clave, ...params)` y `n(número)` para tus propios componentes. Las claves que falten en un idioma salen del de respaldo (`fallback`, español por defecto). Una prop explícita (`no-data-text`, `locale` en las fechas…) gana siempre.

## Movimiento

Tokens en `tokens.css` y patrones en `styles/motion.css`:

| Token | Valor | Uso |
|---|---|---|
| `--au-duration-instant` | 80 ms | hover y color de filas |
| `--au-duration-fast` | 120 ms | controles y salidas |
| `--au-duration-medium` | 180 ms | menús, tooltips, pestañas |
| `--au-duration-slow` | 240 ms | diálogos, desplegables, páginas |
| `--au-duration-slower` | 360 ms | drawers, gráficos, tema |
| `--au-ease-out` / `--au-ease-in` | | entradas / salidas |
| `--au-ease-in-out` | | desplazamientos de A a B |
| `--au-ease-spring` | | pequeños rebotes en controles |

- Las capas flotantes, diálogos y el drawer animan **entrada y salida** (`@starting-style` + `allow-discrete`).
- El acordeón anima su altura (`interpolate-size`); las pestañas tienen un indicador deslizante.
- Los gráficos se dibujan al montarse y al cambiar los datos.
- El cambio de tema usa View Transitions: `theme.transition: 'reveal' | 'fade' | 'none'`.
- `createAura({ motion: 'system' | 'full' | 'reduced' })` y `useMotion()`; con movimiento reducido todo es instantáneo salvo los indicadores de carga.
- Clases para Vue: `au-fade`, `au-collapse`, `au-page`, `au-list`.

### Ejemplo

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AuButton, AuTextField, AuDialog, useToast } from '@quetzalcoders/aura-design-system'

const open = ref(false)
const name = ref('')
const toast = useToast()
</script>

<template>
  <AuButton color="primary" icon="plus" @click="open = true">Nuevo proyecto…</AuButton>

  <AuDialog v-model="open" title="Nuevo proyecto">
    <AuTextField v-model="name" label="Nombre" :rules="[v => !!v || 'Obligatorio']" />
    <template #footer="{ close }">
      <AuButton @click="close">Cancelar</AuButton>
      <AuButton color="primary" @click="close(); toast.success('Proyecto creado')">Crear</AuButton>
    </template>
  </AuDialog>
</template>
```

`<AuToaster />` se monta una vez en la raíz de la app.

## Estructura

```
src/
  index.ts       API pública (de aquí salen los tipos)
  lib.ts         entrada del build: carga el CSS global y reexporta index.ts
  aura.ts        createAura(): el plugin
  theme/         motor de temas: tipos, temas de serie, herencia y derivación, useTheme()
  styles/        tokens.css · base.css · color.css · motion.css · fonts.css (aparte, opcional)
  components/    Au*.vue, validation.ts, transitions.ts, icons.ts, menu.ts, toast.ts, charts.ts, index.ts
  docs/          documentación y plantillas (no se publican)
    router.ts, DocsLayout.vue, DocPage.vue, Example.vue, mock.ts
    pages/foundations · pages/components · pages/templates
main.ts, App.vue  arranque de la documentación
```

## Notas de implementación

- Los estilos de los componentes **no usan `scoped`**: varias primitivas de v0 no renderizan elemento propio (`as: null`), así que todas las clases llevan el prefijo `au-`.
- Las capas flotantes usan la API nativa `popover` y el posicionamiento por anclas de CSS. Si se les pone `display`, tiene que ser dentro de `:popover-open`.
- `ButtonRoot` fuerza `type="button"`; `AuButton type="submit"`/`"reset"` reenvía el clic al `<form>` que lo contiene (`requestSubmit()` / `reset()`).
- Validación común (`components/validation.ts`): todos los campos aceptan `rules`, `validate-on`, `error`, `error-messages`, `max-errors`, `hint`, `persistent-hint`, `messages`, `hide-details` y exponen `validate()`, `reset()`, `resetValidation()`; `<AuForm>` los agrupa (`v-model`, `fast-fail`, `@submit` como promesa).
- Paleta de gráficos validada (separación para daltonismo) en claro y oscuro; el orden de colores es fijo y sigue a la serie, nunca a su posición.
- Para añadir un componente, busca la primitiva en `node_modules/@vuetify/v0/dist/components/<Nombre>/` y dale estilo con sus atributos `data-*`.
