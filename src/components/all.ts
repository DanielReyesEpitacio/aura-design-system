/**
 * Todos los componentes públicos de Aura, para registrarlos globalmente desde
 * `createAura()` (así no hace falta importarlos en cada archivo).
 *
 * Cada entrada de `AuraComponents` lleva su descripción y un ejemplo: el editor
 * los muestra al pasar el ratón por `<AuX>` en cualquier plantilla.
 *
 * Si añades un componente en `components/index.ts`, añádelo también aquí.
 */
import AuApp from './AuApp.vue'
import AuLayout from './AuLayout.vue'
import AuMain from './AuMain.vue'
import AuAppBar from './AuAppBar.vue'
import AuAppBarNavIcon from './AuAppBarNavIcon.vue'
import AuAppBarTitle from './AuAppBarTitle.vue'
import AuFooter from './AuFooter.vue'
import AuSystemBar from './AuSystemBar.vue'
import AuLayoutItem from './AuLayoutItem.vue'
import AuContainer from './AuContainer.vue'
import AuRow from './AuRow.vue'
import AuCol from './AuCol.vue'
import AuSpacer from './AuSpacer.vue'
import AuSheet from './AuSheet.vue'
import AuToolbar from './AuToolbar.vue'
import AuToolbarTitle from './AuToolbarTitle.vue'
import AuToolbarItems from './AuToolbarItems.vue'
import AuResponsive from './AuResponsive.vue'
import AuIcon from './AuIcon.vue'
import AuButton from './AuButton.vue'
import AuButtonGroup from './AuButtonGroup.vue'
import AuBadge from './AuBadge.vue'
import AuTag from './AuTag.vue'
import AuTagGroup from './AuTagGroup.vue'
import AuKbd from './AuKbd.vue'
import AuDivider from './AuDivider.vue'
import AuAvatar from './AuAvatar.vue'
import AuAvatarGroup from './AuAvatarGroup.vue'
import AuCard from './AuCard.vue'
import AuCardItem from './AuCardItem.vue'
import AuCardTitle from './AuCardTitle.vue'
import AuCardSubtitle from './AuCardSubtitle.vue'
import AuCardText from './AuCardText.vue'
import AuCardActions from './AuCardActions.vue'
import AuImg from './AuImg.vue'
import AuParallax from './AuParallax.vue'
import AuCode from './AuCode.vue'
import AuLabel from './AuLabel.vue'
import AuCounter from './AuCounter.vue'
import AuForm from './AuForm.vue'
import AuMessages from './AuMessages.vue'
import AuInput from './AuInput.vue'
import AuValidation from './AuValidation.vue'
import AuFormField from './AuFormField.vue'
import AuTextField from './AuTextField.vue'
import AuTextarea from './AuTextarea.vue'
import AuNumberField from './AuNumberField.vue'
import AuMaskInput from './AuMaskInput.vue'
import AuSelect from './AuSelect.vue'
import AuCombobox from './AuCombobox.vue'
import AuAutocomplete from './AuAutocomplete.vue'
import AuCheckboxBtn from './AuCheckboxBtn.vue'
import AuIconBtn from './AuIconBtn.vue'
import AuCheckbox from './AuCheckbox.vue'
import AuSwitch from './AuSwitch.vue'
import AuRadioGroup from './AuRadioGroup.vue'
import AuRadio from './AuRadio.vue'
import AuSegmented from './AuSegmented.vue'
import AuSlider from './AuSlider.vue'
import AuRangeSlider from './AuRangeSlider.vue'
import AuRating from './AuRating.vue'
import AuOtp from './AuOtp.vue'
import AuFileDrop from './AuFileDrop.vue'
import AuFileInput from './AuFileInput.vue'
import AuDatePicker from './AuDatePicker.vue'
import AuDateInput from './AuDateInput.vue'
import AuTimePicker from './AuTimePicker.vue'
import AuColorPicker from './AuColorPicker.vue'
import AuConfirmEdit from './AuConfirmEdit.vue'
import AuOverlay from './AuOverlay.vue'
import AuTooltip from './AuTooltip.vue'
import AuPopover from './AuPopover.vue'
import AuMenu from './AuMenu.vue'
import AuContextMenu from './AuContextMenu.vue'
import AuDialog from './AuDialog.vue'
import AuAlertDialog from './AuAlertDialog.vue'
import AuDrawer from './AuDrawer.vue'
import AuBottomSheet from './AuBottomSheet.vue'
import AuToaster from './AuToaster.vue'
import AuSnackbar from './AuSnackbar.vue'
import AuSnackbarQueue from './AuSnackbarQueue.vue'
import AuHover from './AuHover.vue'
import AuTabs from './AuTabs.vue'
import AuNav from './AuNav.vue'
import AuNavDrawer from './AuNavDrawer.vue'
import AuBottomNavigation from './AuBottomNavigation.vue'
import AuBreadcrumbs from './AuBreadcrumbs.vue'
import AuPagination from './AuPagination.vue'
import AuStepper from './AuStepper.vue'
import AuStepperVertical from './AuStepperVertical.vue'
import AuPageHeader from './AuPageHeader.vue'
import AuFab from './AuFab.vue'
import AuSpeedDial from './AuSpeedDial.vue'
import AuList from './AuList.vue'
import AuListItem from './AuListItem.vue'
import AuListGroup from './AuListGroup.vue'
import AuListSubheader from './AuListSubheader.vue'
import AuItemGroup from './AuItemGroup.vue'
import AuItem from './AuItem.vue'
import AuSlideGroup from './AuSlideGroup.vue'
import AuSlideGroupItem from './AuSlideGroupItem.vue'
import AuWindow from './AuWindow.vue'
import AuWindowItem from './AuWindowItem.vue'
import AuCarousel from './AuCarousel.vue'
import AuCarouselItem from './AuCarouselItem.vue'
import AuChat from './AuChat.vue'
import AuChatHeader from './AuChatHeader.vue'
import AuChatMessage from './AuChatMessage.vue'
import AuChatDivider from './AuChatDivider.vue'
import AuChatTyping from './AuChatTyping.vue'
import AuChatReply from './AuChatReply.vue'
import AuChatReactions from './AuChatReactions.vue'
import AuChatAttachment from './AuChatAttachment.vue'
import AuChatComposer from './AuChatComposer.vue'
import AuChatListItem from './AuChatListItem.vue'
import AuBanner from './AuBanner.vue'
import AuProgress from './AuProgress.vue'
import AuProgressCircle from './AuProgressCircle.vue'
import AuSpinner from './AuSpinner.vue'
import AuSkeleton from './AuSkeleton.vue'
import AuEmptyState from './AuEmptyState.vue'
import AuTimeline from './AuTimeline.vue'
import AuTimelineItem from './AuTimelineItem.vue'
import AuTable from './AuTable.vue'
import AuDataTable from './AuDataTable.vue'
import AuDataTableServer from './AuDataTableServer.vue'
import AuDataIterator from './AuDataIterator.vue'
import AuVirtualScroll from './AuVirtualScroll.vue'
import AuInfiniteScroll from './AuInfiniteScroll.vue'
import AuTree from './AuTree.vue'
import AuAccordion from './AuAccordion.vue'
import AuProperties from './AuProperties.vue'
import AuStat from './AuStat.vue'
import AuSparkline from './AuSparkline.vue'
import AuLineChart from './AuLineChart.vue'
import AuBarChart from './AuBarChart.vue'
import AuDonut from './AuDonut.vue'
import AuCalendar from './AuCalendar.vue'
import AuLazy from './AuLazy.vue'
import AuNoSsr from './AuNoSsr.vue'
import AuDefaultsProvider from './AuDefaultsProvider.vue'
import AuDataTableVirtual from './AuDataTableVirtual.vue'
import AuLocaleProvider from './AuLocaleProvider.vue'
import AuPullToRefresh from './AuPullToRefresh.vue'
import AuCommandPalette from './AuCommandPalette.vue'
import AuVideo from './AuVideo.vue'
import AuThemeProvider from './AuThemeProvider.vue'
import {
  AuFadeTransition,
  AuScaleTransition,
  AuSlideXTransition,
  AuSlideXReverseTransition,
  AuSlideYTransition,
  AuSlideYReverseTransition,
  AuScrollXTransition,
  AuScrollYTransition,
  AuDialogBottomTransition,
  AuExpandTransition,
  AuExpandXTransition,
} from './transitionComponents'

/** Mapa nombre → componente de todo lo que registra `createAura()`. */
export interface AuraComponents {
  /**
   * Raíz de la aplicación: aplica el tema y crea el layout donde encajan barras, cajones y `AuMain`.
   *
   * @example
   * ```vue
   * <AuApp>
   *   <AuAppBar title="Mi app" />
   *   <AuNavDrawer v-model="menu">…</AuNavDrawer>
   *   <AuMain><RouterView /></AuMain>
   * </AuApp>
   * ```
   */
  AuApp: typeof AuApp
  /**
   * Layout anidado: agrupa barras, cajones y contenido en una zona de la página (no en toda la ventana).
   *
   * @example
   * ```vue
   * <AuLayout full-height>
   *   <AuToolbar title="Panel" />
   *   <AuMain>Contenido</AuMain>
   * </AuLayout>
   * ```
   */
  AuLayout: typeof AuLayout
  /**
   * Zona de contenido principal: deja el hueco exacto que ocupan barras y cajones del layout.
   *
   * @example
   * ```vue
   * <AuMain scrollable>
   *   <AuContainer><RouterView /></AuContainer>
   * </AuMain>
   * ```
   */
  AuMain: typeof AuMain
  /**
   * Barra superior de la aplicación con título, acciones, extensión y comportamientos al hacer scroll.
   *
   * @example
   * ```vue
   * <AuAppBar title="Proyectos" scroll-behavior="hide">
   *   <template #prepend><AuAppBarNavIcon @click="menu = !menu" /></template>
   *   <template #append><AuButton icon="search" icon-only variant="text" /></template>
   * </AuAppBar>
   * ```
   */
  AuAppBar: typeof AuAppBar
  /**
   * Botón de menú (hamburguesa) para abrir el cajón de navegación desde la barra.
   *
   * @example
   * ```vue
   * <AuAppBarNavIcon @click="drawer = !drawer" />
   * ```
   */
  AuAppBarNavIcon: typeof AuAppBarNavIcon
  /**
   * Título de la barra superior; se recorta con puntos suspensivos si no cabe.
   *
   * @example
   * ```vue
   * <AuAppBar><AuAppBarTitle>Facturación</AuAppBarTitle></AuAppBar>
   * ```
   */
  AuAppBarTitle: typeof AuAppBarTitle
  /**
   * Pie de página; con `app` se fija abajo como parte del layout.
   *
   * @example
   * ```vue
   * <AuFooter app height="32">© 2026 Mi empresa</AuFooter>
   * ```
   */
  AuFooter: typeof AuFooter
  /**
   * Barra fina superior para estado del sistema (hora, batería, red) o avisos globales.
   *
   * @example
   * ```vue
   * <AuSystemBar>
   *   <AuIcon name="globe" /> En línea <AuSpacer /> 12:30
   * </AuSystemBar>
   * ```
   */
  AuSystemBar: typeof AuSystemBar
  /**
   * Pieza libre del layout: reserva espacio en un borde (`top`, `bottom`, `left`, `right`) para cualquier contenido.
   *
   * @example
   * ```vue
   * <AuLayoutItem position="bottom" :size="48" model-value>
   *   <div class="mi-reproductor">…</div>
   * </AuLayoutItem>
   * ```
   */
  AuLayoutItem: typeof AuLayoutItem
  /**
   * Contenedor centrado con ancho máximo y márgenes laterales; `fluid` ocupa todo el ancho.
   *
   * @example
   * ```vue
   * <AuContainer max-width="960">…</AuContainer>
   * ```
   */
  AuContainer: typeof AuContainer
  /**
   * Fila de la rejilla de 12 columnas: alinea y separa los `AuCol` que contiene.
   *
   * @example
   * ```vue
   * <AuRow align="center" justify="space-between">
   *   <AuCol cols="12" md="6">A</AuCol>
   *   <AuCol cols="12" md="6">B</AuCol>
   * </AuRow>
   * ```
   */
  AuRow: typeof AuRow
  /**
   * Columna de la rejilla: ancho por punto de ruptura (`cols`, `sm`, `md`…), desplazamiento y orden.
   *
   * @example
   * ```vue
   * <AuCol cols="12" sm="6" lg="4" offset-lg="2">Contenido</AuCol>
   * ```
   */
  AuCol: typeof AuCol
  /**
   * Ocupa el espacio libre de una fila flex: empuja lo siguiente al otro extremo.
   *
   * @example
   * ```vue
   * <AuToolbar>Título <AuSpacer /> <AuButton>Guardar</AuButton></AuToolbar>
   * ```
   */
  AuSpacer: typeof AuSpacer
  /**
   * Superficie básica con color, borde, radio, sombra y medidas: la base para tarjetas y paneles propios.
   *
   * @example
   * ```vue
   * <AuSheet border rounded="lg" :elevation="2" width="320" class="pa-4">Contenido</AuSheet>
   * ```
   */
  AuSheet: typeof AuSheet
  /**
   * Barra de herramientas para cualquier zona (no sólo la superior): título, acciones y extensión.
   *
   * @example
   * ```vue
   * <AuToolbar title="Documentos" density="compact">
   *   <AuSpacer />
   *   <AuButton icon="filter" icon-only variant="text" />
   * </AuToolbar>
   * ```
   */
  AuToolbar: typeof AuToolbar
  /**
   * Título de una `AuToolbar`.
   *
   * @example
   * ```vue
   * <AuToolbar><AuToolbarTitle text="Bandeja" /></AuToolbar>
   * ```
   */
  AuToolbarTitle: typeof AuToolbarTitle
  /**
   * Grupo de botones que ocupan toda la altura de la `AuToolbar`.
   *
   * @example
   * ```vue
   * <AuToolbar>
   *   <AuToolbarItems><AuButton variant="text">Uno</AuButton><AuButton variant="text">Dos</AuButton></AuToolbarItems>
   * </AuToolbar>
   * ```
   */
  AuToolbarItems: typeof AuToolbarItems
  /**
   * Mantiene una proporción fija (16/9, 1…) para medios o tarjetas, con contenido encima.
   *
   * @example
   * ```vue
   * <AuResponsive :aspect-ratio="16 / 9"><iframe src="…" /></AuResponsive>
   * ```
   */
  AuResponsive: typeof AuResponsive
  /**
   * Icono del set de Aura (SVG en línea, hereda el color del texto).
   *
   * @example
   * ```vue
   * <AuIcon name="search" :size="16" />
   * ```
   */
  AuIcon: typeof AuIcon
  /**
   * Botón con color, variante, tamaño, iconos, estado de carga y enlace (`to`/`href`); funciona dentro de `AuButtonGroup` y `AuBottomNavigation`.
   *
   * @example
   * ```vue
   * <AuButton color="primary" prepend-icon="plus" @click="crear">Nuevo</AuButton>
   * <AuButton variant="outlined" :loading="guardando">Guardar</AuButton>
   * <AuButton icon="trash" icon-only variant="text" aria-label="Eliminar" />
   * ```
   */
  AuButton: typeof AuButton
  /**
   * Agrupa botones con el mismo estilo; con `v-model` funciona como selector (uno o varios activos).
   *
   * @example
   * ```vue
   * <AuButtonGroup v-model="alineacion" mandatory variant="outlined">
   *   <AuButton value="left" icon="arrow-left" icon-only />
   *   <AuButton value="center" icon="minus" icon-only />
   *   <AuButton value="right" icon="arrow-right" icon-only />
   * </AuButtonGroup>
   * ```
   */
  AuButtonGroup: typeof AuButtonGroup
  /**
   * Etiqueta pequeña de estado o recuento.
   *
   * @example
   * ```vue
   * <AuBadge color="success">Activo</AuBadge>
   * ```
   */
  AuBadge: typeof AuBadge
  /**
   * Etiqueta interactiva (chip): filtros, selecciones, valores cerrables; se agrupa con `AuTagGroup`.
   *
   * @example
   * ```vue
   * <AuTag color="primary" icon="tag" closable @click:close="quitar">Diseño</AuTag>
   * ```
   */
  AuTag: typeof AuTag
  /**
   * Grupo de `AuTag` seleccionables (uno o varios) con `v-model`; con `filter` muestran un check.
   *
   * @example
   * ```vue
   * <AuTagGroup v-model="filtros" multiple filter>
   *   <AuTag v-for="t in etiquetas" :key="t" :value="t" :text="t" />
   * </AuTagGroup>
   * ```
   */
  AuTagGroup: typeof AuTagGroup
  /**
   * Atajo de teclado: símbolos de Mac o nombres de PC, secuencias (-) y alternativas (espacio).
   *
   * @example
   * ```vue
   * <AuKbd keys="meta+shift+p" />
   * ```
   */
  AuKbd: typeof AuKbd
  /**
   * Separador horizontal o vertical, con texto opcional.
   *
   * @example
   * ```vue
   * <AuDivider label="o continúa con" />
   * ```
   */
  AuDivider: typeof AuDivider
  /**
   * Avatar con imagen o iniciales y punto de estado.
   *
   * @example
   * ```vue
   * <AuAvatar name="Ana Pérez" src="/ana.jpg" status="online" />
   * ```
   */
  AuAvatar: typeof AuAvatar
  /**
   * Avatares superpuestos con «+n» cuando hay más de `max`.
   *
   * @example
   * ```vue
   * <AuAvatarGroup :people="equipo" :max="4" />
   * ```
   */
  AuAvatarGroup: typeof AuAvatarGroup
  /**
   * Tarjeta: cabecera (título, subtítulo, icono o avatar), texto, acciones al pie e imagen de fondo. Se usa con props/slots o componiendo `AuCardItem`, `AuCardTitle`, `AuCardSubtitle`, `AuCardText` y `AuCardActions`.
   *
   * @example
   * ```vue
   * <AuCard title="Plan Pro" subtitle="Facturación mensual" prepend-icon="star" text="Incluye 10 usuarios.">
   *   <template #append><AuMenu icon="more" :items="menu" /></template>
   *   <template #actions>
   *     <AuSpacer />
   *     <AuButton variant="text">Cancelar</AuButton>
   *     <AuButton color="primary">Mejorar</AuButton>
   *   </template>
   * </AuCard>
   *
   * <!-- Por piezas -->
   * <AuCard variant="elevated">
   *   <AuCardItem title="Plan Pro" subtitle="Facturación mensual" />
   *   <AuCardText>Incluye 10 usuarios.</AuCardText>
   *   <AuCardActions><AuButton color="primary">Mejorar</AuButton></AuCardActions>
   * </AuCard>
   * ```
   */
  AuCard: typeof AuCard
  /**
   * Cabecera de tarjeta: `prepend` (icono o avatar), título, subtítulo y `append`.
   *
   * @example
   * ```vue
   * <AuCardItem title="Ana López" subtitle="Diseño" prepend-avatar="/ana.jpg">
   *   <template #append><AuButton icon="more" icon-only variant="text" aria-label="Más" /></template>
   * </AuCardItem>
   * ```
   */
  AuCardItem: typeof AuCardItem
  /**
   * Título de tarjeta, suelto o dentro de `AuCardItem`.
   *
   * @example
   * ```vue
   * <AuCard><AuCardTitle>Resumen</AuCardTitle><AuCardText>…</AuCardText></AuCard>
   * ```
   */
  AuCardTitle: typeof AuCardTitle
  /**
   * Subtítulo de tarjeta en texto secundario.
   *
   * @example
   * ```vue
   * <AuCard><AuCardTitle>Resumen</AuCardTitle><AuCardSubtitle>Últimos 7 días</AuCardSubtitle></AuCard>
   * ```
   */
  AuCardSubtitle: typeof AuCardSubtitle
  /**
   * Cuerpo de tarjeta con el relleno de la tarjeta.
   *
   * @example
   * ```vue
   * <AuCard title="Resumen"><AuCardText>Todo funciona con normalidad.</AuCardText></AuCard>
   * ```
   */
  AuCardText: typeof AuCardText
  /**
   * Fila de acciones al pie de la tarjeta (a la izquierda; `AuSpacer` delante para llevarlas a la derecha).
   *
   * @example
   * ```vue
   * <AuCardActions>
   *   <AuSpacer />
   *   <AuButton variant="text">Cancelar</AuButton>
   *   <AuButton color="primary">Guardar</AuButton>
   * </AuCardActions>
   * ```
   */
  AuCardActions: typeof AuCardActions
  /**
   * Imagen con carga diferida, marcador borroso (`lazy-src`), proporción, ajuste, degradado y estado de error.
   *
   * @example
   * ```vue
   * <AuImg src="/portada.jpg" lazy-src="/portada-mini.jpg" :aspect-ratio="16 / 9" cover>
   *   <template #placeholder><AuSkeleton /></template>
   * </AuImg>
   * ```
   */
  AuImg: typeof AuImg
  /**
   * Imagen de fondo que se desplaza más despacio que la página (efecto parallax).
   *
   * @example
   * ```vue
   * <AuParallax src="/montana.jpg" height="400"><h1>Bienvenido</h1></AuParallax>
   * ```
   */
  AuParallax: typeof AuParallax
  /**
   * Fragmento de código en línea o en bloque, en fuente monoespaciada.
   *
   * @example
   * ```vue
   * <AuCode>pnpm add @quetzalcoders/aura-design-system</AuCode>
   * ```
   */
  AuCode: typeof AuCode
  /**
   * Etiqueta de texto para campos y controles personalizados.
   *
   * @example
   * ```vue
   * <AuLabel text="Correo" for="email" />
   * ```
   */
  AuLabel: typeof AuLabel
  /**
   * Contador de caracteres o elementos (`12 / 100`) que se marca en rojo al pasarse.
   *
   * @example
   * ```vue
   * <AuCounter :value="texto.length" :max="140" />
   * ```
   */
  AuCounter: typeof AuCounter
  /**
   * Formulario que valida todos sus campos: `v-model` indica si es válido y `@submit` recibe una promesa con el resultado.
   *
   * @example
   * ```vue
   * <AuForm v-model="valido" @submit.prevent="enviar">
   *   <AuTextField v-model="email" label="Correo" :rules="[(v) => !!v || 'Obligatorio']" />
   *   <AuButton type="submit" :disabled="!valido">Enviar</AuButton>
   * </AuForm>
   * ```
   */
  AuForm: typeof AuForm
  /**
   * Lista de mensajes de error o ayuda bajo un campo.
   *
   * @example
   * ```vue
   * <AuMessages type="error" :messages="['El correo no es válido']" />
   * ```
   */
  AuMessages: typeof AuMessages
  /**
   * Envoltorio genérico de campo con etiqueta, mensajes, validación e iconos: base para controles propios.
   *
   * @example
   * ```vue
   * <AuInput v-model="valor" label="Color" :rules="[(v) => !!v || 'Elige uno']">
   *   <template #default="{ isValid }"><MiControl v-model="valor" :invalid="isValid === false" /></template>
   * </AuInput>
   * ```
   */
  AuInput: typeof AuInput
  /**
   * Validación sin interfaz: aplica `rules` a un valor y expone errores y `validate()` al slot.
   *
   * @example
   * ```vue
   * <AuValidation v-model="nombre" :rules="[(v) => v.length > 2 || 'Muy corto']" v-slot="{ errorMessages }">
   *   <input v-model="nombre" /> <span>{{ errorMessages[0] }}</span>
   * </AuValidation>
   * ```
   */
  AuValidation: typeof AuValidation
  /**
   * Etiqueta, ayuda y error alrededor de cualquier control.
   *
   * @example
   * ```vue
   * <AuFormField label="Plan" hint="Puedes cambiarlo luego"><MiSelector /></AuFormField>
   * ```
   */
  AuFormField: typeof AuFormField
  /**
   * Campo de texto con etiqueta, iconos, prefijo/sufijo, contador, limpiar y validación.
   *
   * @example
   * ```vue
   * <AuTextField v-model="email" label="Correo" type="email" icon="mail"
   *   :rules="[(v) => /.+@.+/.test(v) || 'Correo no válido']" />
   * ```
   */
  AuTextField: typeof AuTextField
  /**
   * Área de texto con autoajuste de altura, contador y validación.
   *
   * @example
   * ```vue
   * <AuTextarea v-model="nota" label="Notas" :rows="4" :maxlength="500" />
   * ```
   */
  AuTextarea: typeof AuTextarea
  /**
   * Campo numérico con botones de sumar/restar, mínimo, máximo, paso y formato.
   *
   * @example
   * ```vue
   * <AuNumberField v-model="cantidad" label="Cantidad" :min="1" :max="99" />
   * ```
   */
  AuNumberField: typeof AuNumberField
  /**
   * Campo con máscara de formato (`###-###-####`, `AA-####`, presets): escribe y se formatea solo.
   *
   * @example
   * ```vue
   * <AuMaskInput v-model="telefono" label="Teléfono" mask="(###) ###-####" />
   * ```
   */
  AuMaskInput: typeof AuMaskInput
  /**
   * Selector de una o varias opciones de una lista, con búsqueda de teclado, chips y slots por elemento.
   *
   * @example
   * ```vue
   * <AuSelect v-model="pais" label="País" :options="[{ title: 'México', value: 'mx' }, { title: 'España', value: 'es' }]" />
   * ```
   */
  AuSelect: typeof AuSelect
  /**
   * Campo que sugiere opciones y además acepta texto libre (crear etiquetas nuevas).
   *
   * @example
   * ```vue
   * <AuCombobox v-model="etiquetas" label="Etiquetas" :options="sugerencias" multiple />
   * ```
   */
  AuCombobox: typeof AuCombobox
  /**
   * Selector con búsqueda: filtra mientras escribes y sólo admite valores de la lista.
   *
   * @example
   * ```vue
   * <AuAutocomplete v-model="usuario" label="Asignar a" :items="usuarios"
   *   item-title="nombre" item-value="id" clearable />
   * ```
   */
  AuAutocomplete: typeof AuAutocomplete
  /**
   * Casilla sola, sin etiqueta ni mensajes: true-value/false-value, arrays e indeterminado.
   *
   * @example
   * ```vue
   * <AuCheckboxBtn v-model="hecho" aria-label="Hecho" />
   * ```
   */
  AuCheckboxBtn: typeof AuCheckboxBtn
  /**
   * Botón de icono conmutable (v-model:active) con icono y color activos, tamaño libre y giro.
   *
   * @example
   * ```vue
   * <AuIconBtn v-model:active="fav" icon="star" active-color="warning" aria-label="Favorito" />
   * ```
   */
  AuIconBtn: typeof AuIconBtn
  /**
   * Casilla de verificación con estado indeterminado y validación.
   *
   * @example
   * ```vue
   * <AuCheckbox v-model="acepto" label="Acepto los términos" :rules="[(v) => v || 'Obligatorio']" />
   * ```
   */
  AuCheckbox: typeof AuCheckbox
  /**
   * Interruptor de encendido/apagado.
   *
   * @example
   * ```vue
   * <AuSwitch v-model="notificaciones" label="Notificaciones" />
   * ```
   */
  AuSwitch: typeof AuSwitch
  /**
   * Grupo de opciones excluyentes: por `options` o con `AuRadio` dentro.
   *
   * @example
   * ```vue
   * <AuRadioGroup v-model="envio" label="Envío" :options="[{ label: 'Normal', value: 'n' }, { label: 'Urgente', value: 'u' }]" />
   * ```
   */
  AuRadioGroup: typeof AuRadioGroup
  /**
   * Opción suelta de un `AuRadioGroup`, para composiciones propias.
   *
   * @example
   * ```vue
   * <AuRadioGroup v-model="plan">
   *   <AuRadio value="free" label="Gratis" />
   *   <AuRadio value="pro" label="Pro" />
   * </AuRadioGroup>
   * ```
   */
  AuRadio: typeof AuRadio
  /**
   * Control segmentado: elige una (o varias) opciones de un grupo pequeño.
   *
   * @example
   * ```vue
   * <AuSegmented v-model="vista" :options="[{ label: 'Lista', value: 'list' }, { label: 'Rejilla', value: 'grid' }]" />
   * ```
   */
  AuSegmented: typeof AuSegmented
  /**
   * Deslizador de un valor numérico con marcas, pasos y etiqueta del valor.
   *
   * @example
   * ```vue
   * <AuSlider v-model="volumen" label="Volumen" :min="0" :max="100" show-value />
   * ```
   */
  AuSlider: typeof AuSlider
  /**
   * Deslizador de rango con dos tiradores (mínimo y máximo).
   *
   * @example
   * ```vue
   * <AuRangeSlider v-model="precio" label="Precio" :min="0" :max="1000" :step="10" />
   * ```
   */
  AuRangeSlider: typeof AuRangeSlider
  /**
   * Valoración con estrellas (o iconos propios), con medias estrellas y modo lectura.
   *
   * @example
   * ```vue
   * <AuRating v-model="nota" half />
   * ```
   */
  AuRating: typeof AuRating
  /**
   * Campo de código de un solo uso, con una casilla por carácter.
   *
   * @example
   * ```vue
   * <AuOtp v-model="codigo" :length="6" @complete="verificar" />
   * ```
   */
  AuOtp: typeof AuOtp
  /**
   * Zona para arrastrar y soltar archivos, con lista de seleccionados.
   *
   * @example
   * ```vue
   * <AuFileDrop v-model="archivos" accept="image/*" multiple />
   * ```
   */
  AuFileDrop: typeof AuFileDrop
  /**
   * Campo de archivo con chips, tamaño, contador y limpiar; admite arrastrar y soltar.
   *
   * @example
   * ```vue
   * <AuFileInput v-model="adjuntos" label="Adjuntos" multiple chips show-size />
   * ```
   */
  AuFileInput: typeof AuFileInput
  /**
   * Calendario para elegir una fecha, varias o un rango, con vistas de mes, meses y años.
   *
   * @example
   * ```vue
   * <AuDatePicker v-model="fecha" :min="new Date()" />
   * <AuDatePicker v-model="rango" multiple="range" />
   * ```
   */
  AuDatePicker: typeof AuDatePicker
  /**
   * Campo de fecha: se escribe o se elige en un calendario desplegable.
   *
   * @example
   * ```vue
   * <AuDateInput v-model="nacimiento" label="Fecha de nacimiento" clearable />
   * ```
   */
  AuDateInput: typeof AuDateInput
  /**
   * Reloj para elegir hora (24 h o AM/PM), con segundos y límites opcionales.
   *
   * @example
   * ```vue
   * <AuTimePicker v-model="hora" format="24hr" min="08:00" max="18:00" />
   * ```
   */
  AuTimePicker: typeof AuTimePicker
  /**
   * Selector de color con lienzo, tono, opacidad, campos HEX/RGB/HSL, muestras y cuentagotas.
   *
   * @example
   * ```vue
   * <AuColorPicker v-model="color" mode="hexa" show-swatches />
   * ```
   */
  AuColorPicker: typeof AuColorPicker
  /**
   * Edita una copia del valor y sólo lo aplica al pulsar Aceptar (Cancelar lo descarta).
   *
   * @example
   * ```vue
   * <AuConfirmEdit v-model="nombre" v-slot="{ model, actions }">
   *   <AuTextField v-model="model.value" label="Nombre" />
   *   <component :is="actions" />
   * </AuConfirmEdit>
   * ```
   */
  AuConfirmEdit: typeof AuConfirmEdit
  /**
   * Capa sobre la página con fondo oscurecido: base para paneles y cargas a pantalla completa.
   *
   * @example
   * ```vue
   * <AuOverlay v-model="cargando" persistent><AuSpinner :size="32" /></AuOverlay>
   * ```
   */
  AuOverlay: typeof AuOverlay
  /**
   * Texto de ayuda al pasar el ratón o enfocar, con atajo de teclado opcional.
   *
   * @example
   * ```vue
   * <AuTooltip text="Guardar" shortcut="Ctrl+S"><AuButton icon="download" icon-only /></AuTooltip>
   * ```
   */
  AuTooltip: typeof AuTooltip
  /**
   * Panel flotante anclado a un activador, para contenido interactivo.
   *
   * @example
   * ```vue
   * <AuPopover v-model="abierto" title="Filtros">
   *   <template #activator><AuButton>Filtrar</AuButton></template>
   *   …
   * </AuPopover>
   * ```
   */
  AuPopover: typeof AuPopover
  /**
   * Menú desplegable de acciones con atajos, separadores y submenús.
   *
   * @example
   * ```vue
   * <AuMenu label="Acciones" :items="[{ label: 'Editar', icon: 'edit', onSelect: editar }, { type: 'separator' }, { label: 'Eliminar', danger: true }]" />
   * ```
   */
  AuMenu: typeof AuMenu
  /**
   * Menú contextual (clic derecho) sobre una zona.
   *
   * @example
   * ```vue
   * <AuContextMenu :items="acciones"><div class="lienzo">…</div></AuContextMenu>
   * ```
   */
  AuContextMenu: typeof AuContextMenu
  /**
   * Ventana modal con título, contenido y acciones.
   *
   * @example
   * ```vue
   * <AuDialog v-model="abierto" title="Invitar">
   *   …
   *   <template #actions><AuButton color="primary" @click="invitar">Enviar</AuButton></template>
   * </AuDialog>
   * ```
   */
  AuDialog: typeof AuDialog
  /**
   * Diálogo de confirmación para acciones importantes o destructivas.
   *
   * @example
   * ```vue
   * <AuAlertDialog v-model="confirmar" title="¿Eliminar proyecto?" type="error"
   *   confirm-text="Eliminar" @confirm="eliminar" />
   * ```
   */
  AuAlertDialog: typeof AuAlertDialog
  /**
   * Panel lateral modal para detalles o formularios.
   *
   * @example
   * ```vue
   * <AuDrawer v-model="detalle" title="Pedido #1024" side="right">…</AuDrawer>
   * ```
   */
  AuDrawer: typeof AuDrawer
  /**
   * Panel que sube desde abajo: acciones rápidas o detalle en móvil.
   *
   * @example
   * ```vue
   * <AuBottomSheet v-model="hoja" title="Compartir">
   *   <AuList :items="opciones" />
   * </AuBottomSheet>
   * ```
   */
  AuBottomSheet: typeof AuBottomSheet
  /**
   * Contenedor de avisos lanzados con `useToast()` desde cualquier parte de la app.
   *
   * @example
   * ```vue
   * <AuToaster />
   * <!-- en cualquier componente: useToast().success('Guardado') -->
   * ```
   */
  AuToaster: typeof AuToaster
  /**
   * Aviso breve controlado con `v-model` que se cierra solo; acciones, barra de tiempo y posición.
   *
   * @example
   * ```vue
   * <AuSnackbar v-model="aviso" text="Cambios guardados" timer>
   *   <template #actions><AuButton variant="text" @click="deshacer">Deshacer</AuButton></template>
   * </AuSnackbar>
   * ```
   */
  AuSnackbar: typeof AuSnackbar
  /**
   * Cola de avisos: añade textos u objetos al `v-model` y se muestran de uno en uno.
   *
   * @example
   * ```vue
   * <AuSnackbarQueue v-model="avisos" />
   * <!-- avisos.push('Archivo subido') -->
   * ```
   */
  AuSnackbarQueue: typeof AuSnackbarQueue
  /**
   * Expone `isHovering` al slot para cambiar el aspecto al pasar el ratón.
   *
   * @example
   * ```vue
   * <AuHover v-slot="{ isHovering, props }">
   *   <AuCard v-bind="props" :selected="isHovering">…</AuCard>
   * </AuHover>
   * ```
   */
  AuHover: typeof AuHover
  /**
   * Pestañas con paneles, iconos y acciones a la derecha.
   *
   * @example
   * ```vue
   * <AuTabs v-model="pestana" :items="[{ label: 'General', value: 'g' }, { label: 'Seguridad', value: 's' }]" />
   * ```
   */
  AuTabs: typeof AuTabs
  /**
   * Navegación lateral por secciones, con iconos, contadores e hijos plegables.
   *
   * @example
   * ```vue
   * <AuNav v-model="ruta" :sections="[{ items: [{ label: 'Inicio', icon: 'home', to: '/' }] }]" />
   * ```
   */
  AuNav: typeof AuNav
  /**
   * Cajón de navegación del layout: fijo, temporal, modo rail y expandir al pasar el ratón.
   *
   * @example
   * ```vue
   * <AuNavDrawer v-model="menu" v-model:rail="compacto" expand-on-hover>
   *   <AuNav :sections="secciones" />
   * </AuNavDrawer>
   * ```
   */
  AuNavDrawer: typeof AuNavDrawer
  /**
   * Barra de navegación inferior para móvil con 3–5 destinos.
   *
   * @example
   * ```vue
   * <AuBottomNavigation v-model="seccion" grow>
   *   <AuButton value="inicio" prepend-icon="home" stacked>Inicio</AuButton>
   *   <AuButton value="buscar" prepend-icon="search" stacked>Buscar</AuButton>
   * </AuBottomNavigation>
   * ```
   */
  AuBottomNavigation: typeof AuBottomNavigation
  /**
   * Ruta de migas de pan hasta la página actual.
   *
   * @example
   * ```vue
   * <AuBreadcrumbs :items="[{ label: 'Proyectos', to: '/p' }, { label: 'Aura' }]" />
   * ```
   */
  AuBreadcrumbs: typeof AuBreadcrumbs
  /**
   * Paginación con números, anterior/siguiente y resumen.
   *
   * @example
   * ```vue
   * <AuPagination v-model="pagina" :total="240" :per-page="20" show-summary />
   * ```
   */
  AuPagination: typeof AuPagination
  /**
   * Asistente por pasos, horizontal o vertical, con contenido por paso (item.N) y acciones Anterior / Siguiente.
   *
   * @example
   * ```vue
   * <AuStepper v-model="paso" :items="[{ title: 'Datos' }, { title: 'Pago' }, { title: 'Listo' }]">
   *   <template #item.1>Tus datos…</template>
   *   <template #item.2>Método de pago…</template>
   *   <template #item.3>¡Listo!</template>
   * </AuStepper>
   * ```
   */
  AuStepper: typeof AuStepper
  /**
   * AuStepper vertical: cada paso despliega su contenido y sus acciones.
   *
   * @example
   * ```vue
   * <AuStepperVertical v-model="paso" :items="[{ title: 'Repositorio' }, { title: 'Build' }]" editable>
   *   <template #item.1>Elige el repositorio…</template>
   *   <template #item.2>Comando de build…</template>
   * </AuStepperVertical>
   * ```
   */
  AuStepperVertical: typeof AuStepperVertical
  /**
   * Cabecera de página con migas, título, descripción y acciones.
   *
   * @example
   * ```vue
   * <AuPageHeader title="Usuarios" description="Gestiona el acceso del equipo">
   *   <template #actions><AuButton color="primary" prepend-icon="plus">Invitar</AuButton></template>
   * </AuPageHeader>
   * ```
   */
  AuPageHeader: typeof AuPageHeader
  /**
   * Botón de acción flotante para la acción principal de la pantalla.
   *
   * @example
   * ```vue
   * <AuFab app icon="plus" text="Nuevo" @click="crear" />
   * <AuFab app extended icon="edit" text="Redactar" location="bottom start" />
   * ```
   */
  AuFab: typeof AuFab
  /**
   * Despliega varias acciones relacionadas desde un botón (normalmente un `AuFab`).
   *
   * @example
   * ```vue
   * <AuSpeedDial location="top">
   *   <template #activator="{ props }"><AuFab v-bind="props" icon="plus" /></template>
   *   <AuButton icon="file" icon-only /> <AuButton icon="upload" icon-only />
   * </AuSpeedDial>
   * ```
   */
  AuSpeedDial: typeof AuSpeedDial
  /**
   * Lista con elementos, grupos anidados plegables, selección, activación y navegación con teclado.
   *
   * @example
   * ```vue
   * <AuList v-model:selected="elegidos" :items="[{ title: 'Bandeja', value: 'in', prependIcon: 'inbox' }]" selectable />
   * ```
   */
  AuList: typeof AuList
  /**
   * Elemento de lista: título, subtítulo, iconos/avatares, enlace y estado activo.
   *
   * @example
   * ```vue
   * <AuList>
   *   <AuListItem title="Perfil" subtitle="Nombre y foto" prepend-icon="user" to="/perfil" />
   * </AuList>
   * ```
   */
  AuListItem: typeof AuListItem
  /**
   * Grupo plegable dentro de una `AuList` con su activador.
   *
   * @example
   * ```vue
   * <AuListGroup value="ajustes">
   *   <template #activator="{ props }"><AuListItem v-bind="props" title="Ajustes" /></template>
   *   <AuListItem title="Cuenta" />
   * </AuListGroup>
   * ```
   */
  AuListGroup: typeof AuListGroup
  /**
   * Subtítulo de sección dentro de una lista.
   *
   * @example
   * ```vue
   * <AuList><AuListSubheader title="Recientes" /> …</AuList>
   * ```
   */
  AuListSubheader: typeof AuListSubheader
  /**
   * Selección sin interfaz para cualquier contenido: `AuItem` expone `isSelected` y `toggle`.
   *
   * @example
   * ```vue
   * <AuItemGroup v-model="plan" mandatory>
   *   <AuItem v-for="p in planes" :key="p.id" :value="p.id" v-slot="{ isSelected, toggle }">
   *     <AuCard :selected="isSelected" interactive @click="toggle">{{ p.nombre }}</AuCard>
   *   </AuItem>
   * </AuItemGroup>
   * ```
   */
  AuItemGroup: typeof AuItemGroup
  /**
   * Elemento de un `AuItemGroup`.
   *
   * @example
   * ```vue
   * <AuItem value="a" v-slot="{ isSelected, toggle }"><button :class="{ on: isSelected }" @click="toggle">A</button></AuItem>
   * ```
   */
  AuItem: typeof AuItem
  /**
   * Fila desplazable de elementos con flechas, selección y centrado del activo.
   *
   * @example
   * ```vue
   * <AuSlideGroup v-model="categoria" show-arrows center-active>
   *   <AuSlideGroupItem v-for="c in categorias" :key="c" :value="c" v-slot="{ isSelected, toggle }">
   *     <AuTag :color="isSelected ? 'primary' : undefined" @click="toggle">{{ c }}</AuTag>
   *   </AuSlideGroupItem>
   * </AuSlideGroup>
   * ```
   */
  AuSlideGroup: typeof AuSlideGroup
  /**
   * Elemento de un `AuSlideGroup`.
   *
   * @example
   * ```vue
   * <AuSlideGroupItem value="x" v-slot="{ isSelected, toggle }">…</AuSlideGroupItem>
   * ```
   */
  AuSlideGroupItem: typeof AuSlideGroupItem
  /**
   * Muestra un `AuWindowItem` cada vez, con transición, flechas, teclado y deslizar.
   *
   * @example
   * ```vue
   * <AuWindow v-model="paso" show-arrows>
   *   <AuWindowItem :value="1">Paso 1</AuWindowItem>
   *   <AuWindowItem :value="2">Paso 2</AuWindowItem>
   * </AuWindow>
   * ```
   */
  AuWindow: typeof AuWindow
  /**
   * Panel de un `AuWindow`.
   *
   * @example
   * ```vue
   * <AuWindowItem value="intro" eager>…</AuWindowItem>
   * ```
   */
  AuWindowItem: typeof AuWindowItem
  /**
   * Carrusel de imágenes o diapositivas con avance automático, puntos y flechas.
   *
   * @example
   * ```vue
   * <AuCarousel cycle :interval="5000" height="320">
   *   <AuCarouselItem v-for="f in fotos" :key="f" :src="f" />
   * </AuCarousel>
   * ```
   */
  AuCarousel: typeof AuCarousel
  /**
   * Diapositiva de un `AuCarousel` (con `src` muestra una imagen de fondo).
   *
   * @example
   * ```vue
   * <AuCarouselItem src="/slide-1.jpg"><h2>Novedades</h2></AuCarouselItem>
   * ```
   */
  AuCarouselItem: typeof AuCarouselItem
  /**
   * Marco de chat: cabecera, mensajes con scroll que se queda abajo y pie. Solo presentación.
   *
   * @example
   * ```vue
   * <AuChat height="480">
   *   <template #header><AuChatHeader title="Ana López" status="online" /></template>
   *   <AuChatMessage name="Ana López" text="¿Revisas el PR?" time="10:42" />
   *   <AuChatMessage own text="Ahora mismo" time="10:43" status="read" />
   *   <template #footer><AuChatComposer v-model="texto" @submit="enviar" /></template>
   * </AuChat>
   * ```
   */
  AuChat: typeof AuChat
  /**
   * Cabecera de conversación: avatar con presencia, nombre, estado y acciones.
   *
   * @example
   * ```vue
   * <AuChatHeader title="Ana López" subtitle="En línea" status="online" back />
   * ```
   */
  AuChatHeader: typeof AuChatHeader
  /**
   * Mensaje de chat: burbuja propia o ajena, agrupado, estado de envío, editado, cita, adjuntos y reacciones.
   *
   * @example
   * ```vue
   * <AuChatMessage own text="Ahora mismo" time="10:43" status="read" />
   * ```
   */
  AuChatMessage: typeof AuChatMessage
  /**
   * Separador de chat: fecha, «Mensajes nuevos» o aviso del sistema.
   *
   * @example
   * ```vue
   * <AuChatDivider text="Hoy" />
   * ```
   */
  AuChatDivider: typeof AuChatDivider
  /**
   * Indicador «está escribiendo» con puntos animados.
   *
   * @example
   * ```vue
   * <AuChatTyping :names="['Ana']" />
   * ```
   */
  AuChatTyping: typeof AuChatTyping
  /**
   * Cita de un mensaje (dentro de otro mensaje o encima del composer).
   *
   * @example
   * ```vue
   * <AuChatReply name="Ana" text="¿Revisas el PR #91?" closable />
   * ```
   */
  AuChatReply: typeof AuChatReply
  /**
   * Fila de reacciones con contador; emite toggle y add.
   *
   * @example
   * ```vue
   * <AuChatReactions :items="[{ emoji: '👍', count: 3, active: true }]" addable />
   * ```
   */
  AuChatReactions: typeof AuChatReactions
  /**
   * Archivo adjunto: vista previa de imagen o tarjeta con tipo, tamaño, progreso y error.
   *
   * @example
   * ```vue
   * <AuChatAttachment name="informe.pdf" :size="248000" type="application/pdf" />
   * ```
   */
  AuChatAttachment: typeof AuChatAttachment
  /**
   * Caja de escribir: crece con el texto, adjuntar, emoji y enviar (emite submit).
   *
   * @example
   * ```vue
   * <AuChatComposer v-model="texto" @submit="enviar" />
   * ```
   */
  AuChatComposer: typeof AuChatComposer
  /**
   * Fila de lista de conversaciones: avatar, último mensaje, hora y no leídos.
   *
   * @example
   * ```vue
   * <AuList nav>
   *   <AuChatListItem title="Ana López" subtitle="¿Revisas el PR?" time="10:42" :unread="2" status="online" />
   * </AuList>
   * ```
   */
  AuChatListItem: typeof AuChatListItem
  /**
   * Aviso en la página (info, éxito, advertencia, error): variantes, franja de borde, prominent, densidad, acciones y cierre.
   *
   * @example
   * ```vue
   * <AuBanner type="warning" title="Pago pendiente" text="Tu tarjeta caduca este mes." border="start" closable />
   * ```
   */
  AuBanner: typeof AuBanner
  /**
   * Barra de progreso determinada o indeterminada.
   *
   * @example
   * ```vue
   * <AuProgress :model-value="62" label="Subiendo" show-value />
   * ```
   */
  AuProgress: typeof AuProgress
  /**
   * Progreso circular con valor y etiqueta.
   *
   * @example
   * ```vue
   * <AuProgressCircle :value="75" :size="48" label="75 %" />
   * ```
   */
  AuProgressCircle: typeof AuProgressCircle
  /**
   * Indicador de carga giratorio.
   *
   * @example
   * ```vue
   * <AuSpinner :size="20" label="Cargando pedidos" />
   * ```
   */
  AuSpinner: typeof AuSpinner
  /**
   * Marcador de carga con la forma del contenido.
   *
   * @example
   * ```vue
   * <AuSkeleton :lines="3" />
   * ```
   */
  AuSkeleton: typeof AuSkeleton
  /**
   * Estado vacío con icono, título, texto y acciones.
   *
   * @example
   * ```vue
   * <AuEmptyState title="Sin resultados" description="Prueba con otra búsqueda" icon="search" />
   * ```
   */
  AuEmptyState: typeof AuEmptyState
  /**
   * Línea de tiempo vertical u horizontal con puntos, iconos y contenido a ambos lados.
   *
   * @example
   * ```vue
   * <AuTimeline side="end" density="compact">
   *   <AuTimelineItem dot-color="success" icon="check">Pedido entregado</AuTimelineItem>
   *   <AuTimelineItem>Enviado <template #opposite>Ayer</template></AuTimelineItem>
   * </AuTimeline>
   * ```
   */
  AuTimeline: typeof AuTimeline
  /**
   * Elemento de una `AuTimeline`.
   *
   * @example
   * ```vue
   * <AuTimelineItem dot-color="primary" fill-dot size="sm">Versión 2.0 publicada</AuTimelineItem>
   * ```
   */
  AuTimelineItem: typeof AuTimelineItem
  /**
   * Tabla simple con estilos (rayas, hover, cabecera fija) para marcado propio.
   *
   * @example
   * ```vue
   * <AuTable hover fixed-header height="300">
   *   <thead><tr><th>Nombre</th></tr></thead>
   *   <tbody><tr v-for="u in usuarios" :key="u.id"><td>{{ u.nombre }}</td></tr></tbody>
   * </AuTable>
   * ```
   */
  AuTable: typeof AuTable
  /**
   * Tabla de datos con orden, búsqueda, paginación, selección, expansión y agrupación.
   *
   * @example
   * ```vue
   * <AuDataTable :headers="[{ title: 'Nombre', key: 'nombre' }, { title: 'Rol', key: 'rol' }]"
   *   :items="usuarios" show-select v-model="seleccion" :search="buscar" />
   * ```
   */
  AuDataTable: typeof AuDataTable
  /**
   * Tabla de datos paginada en el servidor: emite `update:options` y tú cargas la página.
   *
   * @example
   * ```vue
   * <AuDataTableServer :headers="cabeceras" :items="pagina" :items-length="total" :loading="cargando"
   *   @update:options="cargar" />
   * ```
   */
  AuDataTableServer: typeof AuDataTableServer
  /**
   * Búsqueda, orden, paginación y selección para pintar los datos con tu propio marcado (tarjetas, mosaicos…).
   *
   * @example
   * ```vue
   * <AuDataIterator :items="productos" :items-per-page="6" :search="q" v-slot="{ items }">
   *   <AuRow><AuCol v-for="p in items" :key="p.value" cols="4"><AuCard :title="p.raw.nombre" /></AuCol></AuRow>
   * </AuDataIterator>
   * ```
   */
  AuDataIterator: typeof AuDataIterator
  /**
   * Lista virtual: sólo pinta los elementos visibles, para miles de filas.
   *
   * @example
   * ```vue
   * <AuVirtualScroll :items="logs" height="400" :item-height="24" v-slot="{ item }">
   *   <div>{{ item.mensaje }}</div>
   * </AuVirtualScroll>
   * ```
   */
  AuVirtualScroll: typeof AuVirtualScroll
  /**
   * Carga más contenido al llegar al final (o principio) del scroll.
   *
   * @example
   * ```vue
   * <AuInfiniteScroll height="400" @load="async ({ done }) => { await cargarMas(); done('ok') }">
   *   <div v-for="i in items" :key="i.id">{{ i.titulo }}</div>
   * </AuInfiniteScroll>
   * ```
   */
  AuInfiniteScroll: typeof AuInfiniteScroll
  /**
   * Árbol jerárquico con selección y nodos plegables.
   *
   * @example
   * ```vue
   * <AuTree v-model="seleccion" v-model:expanded="abiertos" :nodes="carpetas" />
   * ```
   */
  AuTree: typeof AuTree
  /**
   * Paneles plegables (uno o varios abiertos).
   *
   * @example
   * ```vue
   * <AuAccordion :items="[{ title: '¿Cómo pago?', value: 'pago' }]" multiple>
   *   <template #text>Con tarjeta o transferencia.</template>
   * </AuAccordion>
   * ```
   */
  AuAccordion: typeof AuAccordion
  /**
   * Lista de pares etiqueta/valor (ficha de propiedades).
   *
   * @example
   * ```vue
   * <AuProperties :items="[{ key: 'id', label: 'ID', value: 'A-12', mono: true }]" :columns="2" />
   * ```
   */
  AuProperties: typeof AuProperties
  /**
   * Indicador con valor, variación y tendencia.
   *
   * @example
   * ```vue
   * <AuStat label="Ingresos" value="$12.4k" delta="+8 %" :trend="[4, 6, 5, 8, 9]" />
   * ```
   */
  AuStat: typeof AuStat
  /**
   * Mini gráfico de línea para tendencias en poco espacio.
   *
   * @example
   * ```vue
   * <AuSparkline :data="[3, 5, 4, 8, 6, 9]" area />
   * ```
   */
  AuSparkline: typeof AuSparkline
  /**
   * Gráfico de líneas con varias series y tooltip.
   *
   * @example
   * ```vue
   * <AuLineChart :labels="meses" :series="[{ name: 'Ventas', data: ventas }]" area />
   * ```
   */
  AuLineChart: typeof AuLineChart
  /**
   * Gráfico de barras agrupadas o apiladas.
   *
   * @example
   * ```vue
   * <AuBarChart :labels="meses" :series="series" stacked />
   * ```
   */
  AuBarChart: typeof AuBarChart
  /**
   * Anillo o tarta (inner-cut="0"): hueco, separación, esquinas redondeadas, leyenda en cualquier lado y porciones ocultables.
   *
   * @example
   * ```vue
   * <AuDonut :data="[{ label: 'Web', value: 60 }, { label: 'App', value: 40 }]" center-label="Total" />
   * ```
   */
  AuDonut: typeof AuDonut
  /**
   * Calendario de eventos con vistas de mes, semana y día.
   *
   * @example
   * ```vue
   * <AuCalendar v-model="fecha" v-model:view-mode="vista"
   *   :events="[{ title: 'Demo', start: '2026-12-15T10:00', end: '2026-12-15T11:00', color: 'primary' }]"
   *   @click:event="(e, ev) => abrir(ev)" />
   * ```
   */
  AuCalendar: typeof AuCalendar
  /**
   * Pinta su contenido sólo cuando entra en pantalla (y lo mantiene después).
   *
   * @example
   * ```vue
   * <AuLazy min-height="200"><GraficoPesado /></AuLazy>
   * ```
   */
  AuLazy: typeof AuLazy
  /**
   * Pinta su contenido sólo en el navegador (no en el renderizado de servidor).
   *
   * @example
   * ```vue
   * <AuNoSsr><MapaInteractivo /></AuNoSsr>
   * ```
   */
  AuNoSsr: typeof AuNoSsr
  /**
   * Cambia los valores por defecto de las props para todo lo que contiene (se suma a `createAura({ defaults })`).
   *
   * @example
   * ```vue
   * <AuDefaultsProvider :defaults="{ AuButton: { variant: 'text', size: 'sm' }, global: { density: 'compact' } }">
   *   <AuButton>Usa text + sm sin escribirlo</AuButton>
   * </AuDefaultsProvider>
   * ```
   */
  AuDefaultsProvider: typeof AuDefaultsProvider
  /**
   * Tabla de datos para miles de filas: solo dibuja las visibles. Misma API que AuDataTable (orden, búsqueda, selección, grupos, expansión), sin paginación.
   *
   * @example
   * ```vue
   * <AuDataTableVirtual :headers="headers" :items="logs" height="480" show-select v-model="seleccion" />
   * ```
   */
  AuDataTableVirtual: typeof AuDataTableVirtual
  /**
   * Cambia el idioma (textos, fechas, números) y la dirección de escritura solo para lo que contiene.
   *
   * @example
   * ```vue
   * <AuLocaleProvider locale="en">
   *   <AuDatePicker v-model="fecha" />
   * </AuLocaleProvider>
   * <AuLocaleProvider locale="ar"><AuDataTable :headers="headers" :items="items" /></AuLocaleProvider>
   * ```
   */
  AuLocaleProvider: typeof AuLocaleProvider
  /**
   * Deslizar hacia abajo para actualizar: emite `load` con `done()` al soltar pasado el umbral.
   *
   * @example
   * ```vue
   * <AuPullToRefresh @load="async ({ done }) => { await recargar(); done() }">
   *   <AuList :items="mensajes" />
   * </AuPullToRefresh>
   * ```
   */
  AuPullToRefresh: typeof AuPullToRefresh
  /**
   * Paleta de comandos: buscador de acciones y páginas que abre un atajo de teclado.
   *
   * @example
   * ```vue
   * <AuCommandPalette v-model="abierta" hotkey="ctrl+k" :items="[
   *   { type: 'subheader', title: 'Navegar' },
   *   { title: 'Panel', prependIcon: 'home', to: '/' },
   *   { type: 'divider' },
   *   { title: 'Nuevo proyecto', prependIcon: 'plus', hotkey: 'ctrl+n', onClick: crear },
   * ]" />
   * ```
   */
  AuCommandPalette: typeof AuCommandPalette
  /**
   * Reproductor de vídeo con controles propios (progreso, tiempo, volumen, pantalla completa, capítulos) o vídeo de fondo.
   *
   * @example
   * ```vue
   * <AuVideo src="/demo.mp4" image="/portada.jpg" aspect-ratio="16/9"
   *   :chapters="[{ start: 0, title: 'Intro' }, { start: '1:20', title: 'Demo' }]" />
   * <AuVideo variant="background" src="/fondo.mp4" height="320" />
   * ```
   */
  AuVideo: typeof AuVideo
  /**
   * Aplica otro tema (claro, oscuro o propio) a una zona de la página.
   *
   * @example
   * ```vue
   * <AuThemeProvider theme="dark"><AuCard title="Siempre oscuro" /></AuThemeProvider>
   * ```
   */
  AuThemeProvider: typeof AuThemeProvider
  /**
   * Transición de fundido para contenido que aparece y desaparece.
   *
   * @example
   * ```vue
   * <AuFadeTransition><div v-if="visible">…</div></AuFadeTransition>
   * ```
   */
  AuFadeTransition: typeof AuFadeTransition
  /**
   * Transición de escala (crece desde el centro).
   *
   * @example
   * ```vue
   * <AuScaleTransition><div v-if="visible">…</div></AuScaleTransition>
   * ```
   */
  AuScaleTransition: typeof AuScaleTransition
  /**
   * Transición deslizando en horizontal.
   *
   * @example
   * ```vue
   * <AuSlideXTransition><div v-if="visible">…</div></AuSlideXTransition>
   * ```
   */
  AuSlideXTransition: typeof AuSlideXTransition
  /**
   * Transición deslizando en horizontal desde el otro lado.
   *
   * @example
   * ```vue
   * <AuSlideXReverseTransition><div v-if="visible">…</div></AuSlideXReverseTransition>
   * ```
   */
  AuSlideXReverseTransition: typeof AuSlideXReverseTransition
  /**
   * Transición deslizando en vertical.
   *
   * @example
   * ```vue
   * <AuSlideYTransition><div v-if="visible">…</div></AuSlideYTransition>
   * <AuSlideYTransition group tag="ul"><li v-for="i in items" :key="i.id">{{ i.nombre }}</li></AuSlideYTransition>
   * ```
   */
  AuSlideYTransition: typeof AuSlideYTransition
  /**
   * Transición deslizando en vertical desde abajo.
   *
   * @example
   * ```vue
   * <AuSlideYReverseTransition><div v-if="visible">…</div></AuSlideYReverseTransition>
   * ```
   */
  AuSlideYReverseTransition: typeof AuSlideYReverseTransition
  /**
   * Transición que desplaza el contenido en horizontal (cambia un valor por otro).
   *
   * @example
   * ```vue
   * <AuScrollXTransition><div v-if="visible">…</div></AuScrollXTransition>
   * ```
   */
  AuScrollXTransition: typeof AuScrollXTransition
  /**
   * Transición que desplaza el contenido en vertical (contadores, cifras).
   *
   * @example
   * ```vue
   * <AuScrollYTransition><div v-if="visible">…</div></AuScrollYTransition>
   * ```
   */
  AuScrollYTransition: typeof AuScrollYTransition
  /**
   * Transición que sube desde abajo como una hoja.
   *
   * @example
   * ```vue
   * <AuDialogBottomTransition><div v-if="visible">…</div></AuDialogBottomTransition>
   * ```
   */
  AuDialogBottomTransition: typeof AuDialogBottomTransition
  /**
   * Transición que despliega y pliega en altura.
   *
   * @example
   * ```vue
   * <AuExpandTransition><div v-if="visible">…</div></AuExpandTransition>
   * ```
   */
  AuExpandTransition: typeof AuExpandTransition
  /**
   * Transición que despliega y pliega en anchura.
   *
   * @example
   * ```vue
   * <AuExpandXTransition><div v-if="visible">…</div></AuExpandXTransition>
   * ```
   */
  AuExpandXTransition: typeof AuExpandXTransition
}

export const components: AuraComponents = {
  AuApp,
  AuLayout,
  AuMain,
  AuAppBar,
  AuAppBarNavIcon,
  AuAppBarTitle,
  AuFooter,
  AuSystemBar,
  AuLayoutItem,
  AuContainer,
  AuRow,
  AuCol,
  AuSpacer,
  AuSheet,
  AuToolbar,
  AuToolbarTitle,
  AuToolbarItems,
  AuResponsive,
  AuIcon,
  AuButton,
  AuButtonGroup,
  AuBadge,
  AuTag,
  AuTagGroup,
  AuKbd,
  AuDivider,
  AuAvatar,
  AuAvatarGroup,
  AuCard,
  AuCardItem,
  AuCardTitle,
  AuCardSubtitle,
  AuCardText,
  AuCardActions,
  AuImg,
  AuParallax,
  AuCode,
  AuLabel,
  AuCounter,
  AuForm,
  AuMessages,
  AuInput,
  AuValidation,
  AuFormField,
  AuTextField,
  AuTextarea,
  AuNumberField,
  AuMaskInput,
  AuSelect,
  AuCombobox,
  AuAutocomplete,
  AuCheckboxBtn,
  AuIconBtn,
  AuCheckbox,
  AuSwitch,
  AuRadioGroup,
  AuRadio,
  AuSegmented,
  AuSlider,
  AuRangeSlider,
  AuRating,
  AuOtp,
  AuFileDrop,
  AuFileInput,
  AuDatePicker,
  AuDateInput,
  AuTimePicker,
  AuColorPicker,
  AuConfirmEdit,
  AuOverlay,
  AuTooltip,
  AuPopover,
  AuMenu,
  AuContextMenu,
  AuDialog,
  AuAlertDialog,
  AuDrawer,
  AuBottomSheet,
  AuToaster,
  AuSnackbar,
  AuSnackbarQueue,
  AuHover,
  AuTabs,
  AuNav,
  AuNavDrawer,
  AuBottomNavigation,
  AuBreadcrumbs,
  AuPagination,
  AuStepper,
  AuStepperVertical,
  AuPageHeader,
  AuFab,
  AuSpeedDial,
  AuList,
  AuListItem,
  AuListGroup,
  AuListSubheader,
  AuItemGroup,
  AuItem,
  AuSlideGroup,
  AuSlideGroupItem,
  AuWindow,
  AuWindowItem,
  AuCarousel,
  AuCarouselItem,
  AuChat,
  AuChatHeader,
  AuChatMessage,
  AuChatDivider,
  AuChatTyping,
  AuChatReply,
  AuChatReactions,
  AuChatAttachment,
  AuChatComposer,
  AuChatListItem,
  AuBanner,
  AuProgress,
  AuProgressCircle,
  AuSpinner,
  AuSkeleton,
  AuEmptyState,
  AuTimeline,
  AuTimelineItem,
  AuTable,
  AuDataTable,
  AuDataTableServer,
  AuDataIterator,
  AuVirtualScroll,
  AuInfiniteScroll,
  AuTree,
  AuAccordion,
  AuProperties,
  AuStat,
  AuSparkline,
  AuLineChart,
  AuBarChart,
  AuDonut,
  AuCalendar,
  AuLazy,
  AuNoSsr,
  AuDefaultsProvider,
  AuDataTableVirtual,
  AuLocaleProvider,
  AuPullToRefresh,
  AuCommandPalette,
  AuVideo,
  AuThemeProvider,
  AuFadeTransition,
  AuScaleTransition,
  AuSlideXTransition,
  AuSlideXReverseTransition,
  AuSlideYTransition,
  AuSlideYReverseTransition,
  AuScrollXTransition,
  AuScrollYTransition,
  AuDialogBottomTransition,
  AuExpandTransition,
  AuExpandXTransition,
}

export type AuraComponentName = keyof AuraComponents

// Tipos de las plantillas: con el registro global, `<AuButton>` sigue teniendo
// autocompletado, comprobación de props y esta documentación sin importarlo.
declare module 'vue' {
  export interface GlobalComponents extends AuraComponents {}
}
