export { cn } from './lib/cn'
export { initials } from './lib/initials'
export {
  hasActiveChild as hasActiveNavChild,
  isActive as isNavItemActive,
  type NavItem,
  type NavMatch,
  type NavRowAction,
  type NavRowActions,
  type NavSection,
} from './lib/nav'

export {
  ActionSheet,
  type ActionSheetAction,
  type ActionSheetProps,
} from './components/action-sheet'
export { AppBarActions, AppBarButton, BottomActions, FloatingAction } from './components/app-bar'
export {
  AppShell,
  type AppShellAction,
  type AppShellMobileAccount,
  type AppShellNavLink,
  type AppShellProps,
  type AppShellSearch,
} from './components/app-shell'
export { DrawerAccountButton, type DrawerAccountButtonProps } from './components/app-shell-account'
export {
  CreateDialog,
  SHEET_DIALOG_CLASS,
  type CreateDialogDestructiveAction,
  type CreateDialogDiscard,
  type CreateDialogProps,
  type CreateDialogReading,
  type CreateDialogSteps,
} from './components/create-dialog'
export {
  FilterMenu,
  type FilterMenuChoice,
  type FilterMenuFilter,
  type FilterMenuLabels,
  type FilterMenuMulti,
  type FilterMenuPeriod,
  type FilterMenuProps,
  type FilterMenuToggle,
  type FilterOption,
  type FilterPeriodPreset,
} from './components/filter-menu'
export {
  GroupedList,
  GroupedListItem,
  type GroupedListItemProps,
  type GroupedListProps,
} from './components/grouped-list'
export { InfoHint } from './components/info-hint'
export { MobileHeader, type MobileHeaderProps } from './components/mobile-header'
export { ModeSwitch, type ModeSwitchOption, type ModeSwitchProps } from './components/mode-switch'
export {
  SearchInput,
  ToolbarSearch,
  type SearchInputProps,
  type ToolbarSearchProps,
} from './components/search-input'
export {
  type SettingsAppearanceLabels,
  type SettingsSignOut,
  type SettingsWorkspace,
  type SettingsWorkspaces,
} from './components/settings-mobile-blocks'
export { SheetBar } from './components/sheet-bar'
export { RoutedEditorSheet, SheetDialogContent } from './components/sheet-dialog'
export { StatCard, type StatTrend } from './components/stat-card'
export {
  WorkspacePicker,
  type WorkspacePickerItem,
  type WorkspacePickerProps,
} from './components/workspace-picker'

export {
  DropdownMenuAccountHeader,
  USER_MENU_WIDTH,
  UserMenu,
  userMenuInitials,
  type UserMenuProps,
} from './components/user-menu'

export { Calendar } from './components/calendar'
export { DateField, type DateFieldProps } from './components/date-field'
export { DatePickerButton, type DatePickerButtonProps } from './components/date-picker-button'
export {
  MonthPicker,
  formatMonthLabel,
  type MonthPickerProps,
  type MonthValue,
} from './components/month-picker'
export { PasswordInput, type PasswordInputProps } from './components/password-input'

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './components/alert-dialog'
export {
  AuthCard,
  AuthLegalNotice,
  AuthPanel,
  type AuthCardProps,
  type AuthLegalLink,
  type AuthLegalNoticeProps,
  type AuthPanelProps,
} from './components/auth-sign-in'
export { AuthSplitScreen, type AuthSplitScreenProps } from './components/auth-split-screen'
export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from './components/avatar'
export { Badge, badgeVariants } from './components/badge'
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './components/breadcrumb'
export { Button, buttonVariants } from './components/button'
export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from './components/button-group'
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/card'
export { Checkbox } from './components/checkbox'
export { Container, containerVariants, type ContainerProps } from './components/container'
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './components/dialog'
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDrill,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './components/dropdown-menu'
export {
  Dropzone,
  DropzonePreview,
  DropzonePreviews,
  type DropzonePreviewProps,
  type DropzoneProps,
  type DropzoneRejection,
} from './components/dropzone'
export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateSuggestion,
} from './components/empty-state'
export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldInfo,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from './components/field'
export { HighlightedTextarea } from './components/highlighted-textarea'
export type { BrandIconProps } from './components/icons/brand-icon'
export { GoogleIcon } from './components/icons/google-icon'
export { MicrosoftIcon } from './components/icons/microsoft-icon'
export { WhatsappIcon } from './components/icons/whatsapp-icon'
export { Input } from './components/input'
export { InputGroup, InputGroupAddon, InputGroupInput } from './components/input-group'
export { Label } from './components/label'
export {
  List,
  ListItem,
  ListItemActions,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemMedia,
  ListItemMeta,
  ListItemTitle,
  ListItemTrailing,
  ListSkeleton,
  listItemVariants,
  listVariants,
  type ListEmptyContent,
  type ListFilterConfig,
  type ListItemDescriptor,
  type ListPaginationConfig,
  type ListProps,
  type ListSearchConfig,
} from './components/list'
export { Main, mainVariants } from './components/main'
export { NewVersionNotice, type NewVersionNoticeProps } from './components/new-version-notice'
export {
  PageHeader,
  PageHeaderSkeleton,
  type PageHeaderAction,
  type PageHeaderProps,
  type PageHeaderSkeletonProps,
} from './components/page-header'
export { PageToolbar, type PageToolbarProps } from './components/page-toolbar'
export { Pagination, type PaginationProps } from './components/pagination'
export { PullToRefresh, type PullToRefreshProps } from './components/pull-to-refresh'
export { RadioGroup, RadioGroupItem } from './components/radio-group'
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './components/select'
export {
  AuthLayout,
  SITE_CONTAINER,
  SiteBrand,
  SiteHeader,
  type AuthLayoutProps,
  type SiteBrandProps,
  type SiteHeaderProps,
} from './components/site-header'
export { Skeleton } from './components/skeleton'
export { Toaster } from './components/sonner'
export { Spinner } from './components/spinner'
export { StatusDot, statusDotVariants, type StatusDotProps } from './components/status-dot'
export { Stepper } from './components/stepper'
export { SubmitButton } from './components/submit-button'
export { Switch } from './components/switch'
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './components/table'
export {
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
  tabsListVariants,
} from './components/tabs'
export { Textarea } from './components/textarea'
export { ThemeProvider } from './components/theme-provider'
export { ThemeSetting, type ThemeChoice, type ThemeSettingLabels } from './components/theme-setting'
export {
  ThemeToggle,
  type ThemeToggleLabels,
  type ThemeToggleProps,
} from './components/theme-toggle'
export { Typography, typographyVariants } from './components/typography'

export {
  AccountSettings,
  type AccountSettingsLabels,
  type SettingsAccount,
} from './components/account-settings'
export { Banner, BannerDescription, BannerTitle, bannerVariants } from './components/banner'
export { CodeBlock, type CodeBlockProps } from './components/code-block'
export { Collapsible, CollapsibleContent, CollapsibleTrigger } from './components/collapsible'
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  useCommandShortcut,
} from './components/command'
export {
  CreateTile,
  CreateTiles,
  type CreateTileProps,
  type CreateTilesProps,
} from './components/create-tiles'
export {
  DetailHeader,
  type DetailHeaderParent,
  type DetailHeaderProps,
} from './components/detail-header'
export { Divider } from './components/divider'
export {
  InstallApp,
  InstallAppMenuItem,
  openInstallInstructions,
  type InstallAppProps,
} from './components/install-app'
export { ItemCard, type ItemCardProps } from './components/item-card'
export { Kbd, KbdGroup } from './components/kbd'
export {
  OnboardingDialog,
  SetupRow,
  type OnboardingDialogProps,
  type SetupRowProps,
} from './components/onboarding-dialog'
export { Popover, PopoverContent, PopoverTrigger } from './components/popover'
export { Prose } from './components/prose'
export { RadioCard, RadioCardGroup } from './components/radio-card'
export { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/resizable'
export { ScrollArea, ScrollBar } from './components/scroll-area'
export { SegmentedControl, SegmentedControlItem } from './components/segmented-control'
export { Separator } from './components/separator'
export { SettingRow, SettingRowGroup } from './components/setting-row'
export {
  SettingsBlock,
  SettingsDialog,
  SettingsEmpty,
  SettingsGroup,
  SettingsItem,
  SettingsStack,
  matchSections as matchSettingsSections,
  type SettingsDialogLabels,
  type SettingsDialogProps,
  type SettingsDialogSection,
} from './components/settings-dialog'
export {
  type SettingsAbout,
  type SettingsAboutLink,
  type SettingsDialogAccount,
} from './components/settings-dialog-mobile'
export { SettingsSection } from './components/settings-section'
export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './components/sheet'
export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from './components/sidebar'
export {
  APP_TOOLBAR_HEIGHT,
  AppToolbar,
  PeekSidebar,
  SidebarPeekProvider,
  useSidebarPeek,
  type AppToolbarLabels,
} from './components/sidebar-peek'
export { SocialButton, type SocialButtonProps } from './components/social-button'
export {
  SidePanel,
  SplitView,
  type SidePanelProps,
  type SplitViewProps,
} from './components/split-view'
export {
  IconPicker,
  SwatchPicker,
  type IconOption,
  type IconPickerProps,
  type SwatchOption,
  type SwatchPickerProps,
} from './components/swatch-picker'
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/tooltip'
export {
  SortMenu,
  ViewToggle,
  type SortMenuProps,
  type SortOption,
  type ViewMode,
  type ViewToggleProps,
} from './components/view-options'
export {
  useAutosaveForm,
  type AutosaveFormOptions,
  type AutosaveResult,
} from './hooks/use-autosave-form'
export { useElementSize, type ElementSize } from './hooks/use-element-size'
export { openHashSection, useHashSection, type HashSection } from './hooks/use-hash-section'
export {
  useInstallPrompt,
  type InstallMethod,
  type InstallPromptState,
} from './hooks/use-install-prompt'
export { useIsMobile } from './hooks/use-mobile'
export { useScrollStrip, type ScrollStripEdges } from './hooks/use-scroll-strip'
export { pendingLabelFor, useSubmitGuard } from './hooks/use-submit-guard'

// Search text: case and accents ignored ("joao" finds "João").
export { normalizeSearch } from './lib/search'
