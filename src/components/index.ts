// Aura Design System — componentes y utilidades (sin CSS: los estilos los carga src/lib.ts).

// Layout y rejilla (como v-app, v-main, v-app-bar, v-footer, v-container, v-row, v-col)
export { default as AuApp } from './AuApp.vue'
export { default as AuLayout } from './AuLayout.vue'
export { default as AuMain } from './AuMain.vue'
export { default as AuAppBar } from './AuAppBar.vue'
export { default as AuAppBarNavIcon } from './AuAppBarNavIcon.vue'
export { default as AuAppBarTitle } from './AuAppBarTitle.vue'
export { default as AuFooter } from './AuFooter.vue'
export { default as AuContainer } from './AuContainer.vue'
export { default as AuRow } from './AuRow.vue'
export { default as AuCol } from './AuCol.vue'
export { default as AuSpacer } from './AuSpacer.vue'
export { AuLayoutKey, createLayout, useLayout, useLayoutItem, type LayoutContext, type LayoutItem, type LayoutItemOptions, type LayoutPosition } from './layout'
export type { GridAlign, GridAlignContent, GridAlignSelf, GridBreakpoint, GridCols, GridJustify, GridOffset, GridOrder } from './grid'

// Básicos
export { default as AuIcon } from './AuIcon.vue'
export { default as AuButton } from './AuButton.vue'
export { default as AuBadge } from './AuBadge.vue'
export { default as AuTag } from './AuTag.vue'
export { default as AuKbd } from './AuKbd.vue'
export { default as AuDivider } from './AuDivider.vue'
export { default as AuAvatar } from './AuAvatar.vue'
export { default as AuAvatarGroup } from './AuAvatarGroup.vue'
export { default as AuCard } from './AuCard.vue'

// Formularios
export { default as AuForm } from './AuForm.vue'
export { default as AuMessages } from './AuMessages.vue'
export {
  AuFormKey,
  createForm,
  useValidation,
  type FormContext,
  type FormValidationResult,
  type FieldValidationResult,
  type SubmitEventPromise,
  type ValidateOn,
  type ValidationProps,
  type ValidationRule,
  type ValidationResult,
} from './validation'
export { default as AuFormField } from './AuFormField.vue'
export { default as AuTextField } from './AuTextField.vue'
export { default as AuTextarea } from './AuTextarea.vue'
export { default as AuNumberField } from './AuNumberField.vue'
export { default as AuSelect } from './AuSelect.vue'
export { default as AuCombobox } from './AuCombobox.vue'
export { default as AuCheckbox } from './AuCheckbox.vue'
export { default as AuSwitch } from './AuSwitch.vue'
export { default as AuRadioGroup } from './AuRadioGroup.vue'
export { default as AuSegmented } from './AuSegmented.vue'
export { default as AuSlider } from './AuSlider.vue'
export { default as AuRating } from './AuRating.vue'
export { default as AuOtp } from './AuOtp.vue'
export { default as AuFileDrop } from './AuFileDrop.vue'

// Overlays
export { default as AuTooltip } from './AuTooltip.vue'
export { default as AuPopover } from './AuPopover.vue'
export { default as AuMenu } from './AuMenu.vue'
export { default as AuContextMenu } from './AuContextMenu.vue'
export { default as AuDialog } from './AuDialog.vue'
export { default as AuAlertDialog } from './AuAlertDialog.vue'
export { default as AuDrawer } from './AuDrawer.vue'
export { default as AuToaster } from './AuToaster.vue'
export { useToast, type Toast, type ToastType } from './toast'
export type { MenuEntry } from './menu'

// Navegación
export { default as AuTabs } from './AuTabs.vue'
export { default as AuNav } from './AuNav.vue'
export { default as AuNavDrawer } from './AuNavDrawer.vue'
export { AuNavDrawerKey, type NavDrawerContext } from './navdrawer'
export { default as AuBreadcrumbs } from './AuBreadcrumbs.vue'
export { default as AuPagination } from './AuPagination.vue'
export { default as AuStepper } from './AuStepper.vue'
export { default as AuPageHeader } from './AuPageHeader.vue'

// Feedback
export { default as AuBanner } from './AuBanner.vue'
export { default as AuProgress } from './AuProgress.vue'
export { default as AuProgressCircle } from './AuProgressCircle.vue'
export { default as AuSpinner } from './AuSpinner.vue'
export { default as AuSkeleton } from './AuSkeleton.vue'
export { default as AuEmptyState } from './AuEmptyState.vue'

// Datos
export { default as AuTable } from './AuTable.vue'
export { default as AuDataTable } from './AuDataTable.vue'
export { default as AuDataTableServer } from './AuDataTableServer.vue'
export type { DataTableHeader, DataTableOptions, DataTableProps, SortItem } from './datatable'
export { default as AuTree } from './AuTree.vue'
export { default as AuAccordion } from './AuAccordion.vue'
export { default as AuProperties } from './AuProperties.vue'
export { default as AuStat } from './AuStat.vue'
export { default as AuSparkline } from './AuSparkline.vue'
export { default as AuLineChart } from './AuLineChart.vue'
export { default as AuBarChart } from './AuBarChart.vue'
export { default as AuDonut } from './AuDonut.vue'
export { seriesColor, type Series } from './charts'

export { icons, type IconName } from './icons'
export { colorNames, useColor, type AuColor, type AuColorName, type AuVariant } from './color'

// Temas y plugin
export { default as AuThemeProvider } from './AuThemeProvider.vue'
export { useTheme, createTheme, AuraThemeKey, lightColors, darkColors, resolveTheme, cssVar, readableOn } from '../theme'
export type { ThemeInstance, ThemeDefinition, ThemeColors, ThemeColorKey, ThemeOptions, ResolvedTheme } from '../theme'
export { createAura, type Aura, type AuraOptions } from '../aura'
export { components, type AuraComponentName } from './all'
export { useDisplay, breakpoints, type Breakpoint, type DisplayInstance } from '../display'
export { useMotion, type MotionInstance, type MotionPreference } from '../motion'
