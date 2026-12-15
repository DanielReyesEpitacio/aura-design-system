/**
 * Todos los componentes públicos de Aura, para registrarlos globalmente desde
 * `createAura()` (así no hace falta importarlos en cada archivo).
 *
 * Generado a partir de las exportaciones de `components/index.ts`: si añades un
 * componente allí, añádelo también aquí.
 */
import AuApp from './AuApp.vue'
import AuLayout from './AuLayout.vue'
import AuMain from './AuMain.vue'
import AuAppBar from './AuAppBar.vue'
import AuAppBarNavIcon from './AuAppBarNavIcon.vue'
import AuAppBarTitle from './AuAppBarTitle.vue'
import AuFooter from './AuFooter.vue'
import AuContainer from './AuContainer.vue'
import AuRow from './AuRow.vue'
import AuCol from './AuCol.vue'
import AuSpacer from './AuSpacer.vue'
import AuIcon from './AuIcon.vue'
import AuButton from './AuButton.vue'
import AuBadge from './AuBadge.vue'
import AuTag from './AuTag.vue'
import AuKbd from './AuKbd.vue'
import AuDivider from './AuDivider.vue'
import AuAvatar from './AuAvatar.vue'
import AuAvatarGroup from './AuAvatarGroup.vue'
import AuCard from './AuCard.vue'
import AuForm from './AuForm.vue'
import AuMessages from './AuMessages.vue'
import AuFormField from './AuFormField.vue'
import AuTextField from './AuTextField.vue'
import AuTextarea from './AuTextarea.vue'
import AuNumberField from './AuNumberField.vue'
import AuSelect from './AuSelect.vue'
import AuCombobox from './AuCombobox.vue'
import AuCheckbox from './AuCheckbox.vue'
import AuSwitch from './AuSwitch.vue'
import AuRadioGroup from './AuRadioGroup.vue'
import AuSegmented from './AuSegmented.vue'
import AuSlider from './AuSlider.vue'
import AuRating from './AuRating.vue'
import AuOtp from './AuOtp.vue'
import AuFileDrop from './AuFileDrop.vue'
import AuTooltip from './AuTooltip.vue'
import AuPopover from './AuPopover.vue'
import AuMenu from './AuMenu.vue'
import AuContextMenu from './AuContextMenu.vue'
import AuDialog from './AuDialog.vue'
import AuAlertDialog from './AuAlertDialog.vue'
import AuDrawer from './AuDrawer.vue'
import AuToaster from './AuToaster.vue'
import AuTabs from './AuTabs.vue'
import AuNav from './AuNav.vue'
import AuNavDrawer from './AuNavDrawer.vue'
import AuBreadcrumbs from './AuBreadcrumbs.vue'
import AuPagination from './AuPagination.vue'
import AuStepper from './AuStepper.vue'
import AuPageHeader from './AuPageHeader.vue'
import AuBanner from './AuBanner.vue'
import AuProgress from './AuProgress.vue'
import AuProgressCircle from './AuProgressCircle.vue'
import AuSpinner from './AuSpinner.vue'
import AuSkeleton from './AuSkeleton.vue'
import AuEmptyState from './AuEmptyState.vue'
import AuTable from './AuTable.vue'
import AuDataTable from './AuDataTable.vue'
import AuDataTableServer from './AuDataTableServer.vue'
import AuTree from './AuTree.vue'
import AuAccordion from './AuAccordion.vue'
import AuProperties from './AuProperties.vue'
import AuStat from './AuStat.vue'
import AuSparkline from './AuSparkline.vue'
import AuLineChart from './AuLineChart.vue'
import AuBarChart from './AuBarChart.vue'
import AuDonut from './AuDonut.vue'
import AuThemeProvider from './AuThemeProvider.vue'

/** Mapa nombre → componente de todo lo que registra `createAura()`. */
export interface AuraComponents {
  AuApp: typeof AuApp
  AuLayout: typeof AuLayout
  AuMain: typeof AuMain
  AuAppBar: typeof AuAppBar
  AuAppBarNavIcon: typeof AuAppBarNavIcon
  AuAppBarTitle: typeof AuAppBarTitle
  AuFooter: typeof AuFooter
  AuContainer: typeof AuContainer
  AuRow: typeof AuRow
  AuCol: typeof AuCol
  AuSpacer: typeof AuSpacer
  AuIcon: typeof AuIcon
  AuButton: typeof AuButton
  AuBadge: typeof AuBadge
  AuTag: typeof AuTag
  AuKbd: typeof AuKbd
  AuDivider: typeof AuDivider
  AuAvatar: typeof AuAvatar
  AuAvatarGroup: typeof AuAvatarGroup
  AuCard: typeof AuCard
  AuForm: typeof AuForm
  AuMessages: typeof AuMessages
  AuFormField: typeof AuFormField
  AuTextField: typeof AuTextField
  AuTextarea: typeof AuTextarea
  AuNumberField: typeof AuNumberField
  AuSelect: typeof AuSelect
  AuCombobox: typeof AuCombobox
  AuCheckbox: typeof AuCheckbox
  AuSwitch: typeof AuSwitch
  AuRadioGroup: typeof AuRadioGroup
  AuSegmented: typeof AuSegmented
  AuSlider: typeof AuSlider
  AuRating: typeof AuRating
  AuOtp: typeof AuOtp
  AuFileDrop: typeof AuFileDrop
  AuTooltip: typeof AuTooltip
  AuPopover: typeof AuPopover
  AuMenu: typeof AuMenu
  AuContextMenu: typeof AuContextMenu
  AuDialog: typeof AuDialog
  AuAlertDialog: typeof AuAlertDialog
  AuDrawer: typeof AuDrawer
  AuToaster: typeof AuToaster
  AuTabs: typeof AuTabs
  AuNav: typeof AuNav
  AuNavDrawer: typeof AuNavDrawer
  AuBreadcrumbs: typeof AuBreadcrumbs
  AuPagination: typeof AuPagination
  AuStepper: typeof AuStepper
  AuPageHeader: typeof AuPageHeader
  AuBanner: typeof AuBanner
  AuProgress: typeof AuProgress
  AuProgressCircle: typeof AuProgressCircle
  AuSpinner: typeof AuSpinner
  AuSkeleton: typeof AuSkeleton
  AuEmptyState: typeof AuEmptyState
  AuTable: typeof AuTable
  AuDataTable: typeof AuDataTable
  AuDataTableServer: typeof AuDataTableServer
  AuTree: typeof AuTree
  AuAccordion: typeof AuAccordion
  AuProperties: typeof AuProperties
  AuStat: typeof AuStat
  AuSparkline: typeof AuSparkline
  AuLineChart: typeof AuLineChart
  AuBarChart: typeof AuBarChart
  AuDonut: typeof AuDonut
  AuThemeProvider: typeof AuThemeProvider
}

export const components: AuraComponents = {
  AuApp,
  AuLayout,
  AuMain,
  AuAppBar,
  AuAppBarNavIcon,
  AuAppBarTitle,
  AuFooter,
  AuContainer,
  AuRow,
  AuCol,
  AuSpacer,
  AuIcon,
  AuButton,
  AuBadge,
  AuTag,
  AuKbd,
  AuDivider,
  AuAvatar,
  AuAvatarGroup,
  AuCard,
  AuForm,
  AuMessages,
  AuFormField,
  AuTextField,
  AuTextarea,
  AuNumberField,
  AuSelect,
  AuCombobox,
  AuCheckbox,
  AuSwitch,
  AuRadioGroup,
  AuSegmented,
  AuSlider,
  AuRating,
  AuOtp,
  AuFileDrop,
  AuTooltip,
  AuPopover,
  AuMenu,
  AuContextMenu,
  AuDialog,
  AuAlertDialog,
  AuDrawer,
  AuToaster,
  AuTabs,
  AuNav,
  AuNavDrawer,
  AuBreadcrumbs,
  AuPagination,
  AuStepper,
  AuPageHeader,
  AuBanner,
  AuProgress,
  AuProgressCircle,
  AuSpinner,
  AuSkeleton,
  AuEmptyState,
  AuTable,
  AuDataTable,
  AuDataTableServer,
  AuTree,
  AuAccordion,
  AuProperties,
  AuStat,
  AuSparkline,
  AuLineChart,
  AuBarChart,
  AuDonut,
  AuThemeProvider,
}

export type AuraComponentName = keyof AuraComponents

// Tipos de las plantillas: con el registro global, `<AuButton>` sigue teniendo
// autocompletado y comprobación de props sin importarlo.
declare module 'vue' {
  export interface GlobalComponents extends AuraComponents {}
}
