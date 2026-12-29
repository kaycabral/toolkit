'use client'

import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import * as React from 'react'

import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { ignoreWhenDisabled } from '../lib/disabled-pointer'
import { CHECKBOX } from './checkbox'

function DropdownMenu({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({
  onPointerDown,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      onPointerDown={ignoreWhenDisabled(onPointerDown)}
      {...props}
    />
  )
}

// Phones: the Claude iOS app's menu — a large rounded, translucent card,
// native-height rows (44px, 17px text) and the check on the left.
const PHONE_CONTENT =
  'max-md:bg-popover/85 max-md:rounded-[28px] max-md:p-2 max-md:shadow-2xl max-md:backdrop-blur-xl max-md:backdrop-saturate-150'
const PHONE_ROW =
  "max-md:min-h-11 max-md:gap-3 max-md:rounded-xl max-md:px-3 max-md:text-base max-md:[&_svg:not([class*='size-'])]:size-5"
const PHONE_CHECK_ROW = cn(PHONE_ROW, 'max-md:pr-3 max-md:pl-10')
const PHONE_INDICATOR = 'max-md:right-auto max-md:left-3'

// Which `DropdownMenuDrill` of the open menu is expanded (null: none).
const DrillContext = React.createContext<{
  open: string | null
  setOpen: (id: string | null) => void
}>({ open: null, setOpen: () => undefined })

function DropdownMenuContent({
  className,
  align = 'start',
  sideOffset = 4,
  children,
  onCloseAutoFocus,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  // Collapsed again whenever the menu closes: the content may stay mounted
  // (presence, a re-rendering parent), and a drill left open would reopen
  // the menu with every other row hidden.
  const [drill, setDrill] = React.useState<string | null>(null)
  const drillValue = React.useMemo(() => ({ open: drill, setOpen: setDrill }), [drill])
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        data-drill={drill === null ? undefined : ''}
        onCloseAutoFocus={(event) => {
          setDrill(null)
          onCloseAutoFocus?.(event)
        }}
        className={cn(
          // An expanded drill takes the whole menu (Claude app's "Categoria").
          'data-drill:[&>*:not([data-drill-open])]:hidden',
          'bg-popover text-popover-foreground ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 max-h-(--radix-dropdown-menu-content-available-height) w-(--radix-dropdown-menu-trigger-width) min-w-32 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg p-1 shadow-md ring-1 duration-100 data-[state=closed]:overflow-hidden',
          PHONE_CONTENT,
          className,
        )}
        {...props}
      >
        <DrillContext.Provider value={drillValue}>{children}</DrillContext.Provider>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

const DRILL_ROW =
  "focus:bg-accent focus:text-accent-foreground flex cursor-default items-center gap-3 rounded-md px-1.5 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 " +
  PHONE_ROW

/** Label over the current value, as the drill row shows it. */
function DrillLabel({
  label,
  value,
  strong,
}: {
  label: React.ReactNode
  value?: React.ReactNode
  strong?: boolean
}) {
  return (
    <span className="grid min-w-0 flex-1">
      <span className={cn('truncate', strong && 'font-semibold')}>{label}</span>
      {value ? (
        <span className="text-muted-foreground truncate text-xs max-md:text-sm">{value}</span>
      ) : null}
    </span>
  )
}

/**
 * A choice inside the menu, as the Claude app's "Ordenar por / Padrão ›":
 * the row shows the label over the current value; selecting it expands the
 * options in place of the whole menu, under a header that collapses it back.
 * Put the options (usually a `DropdownMenuRadioGroup`) in `children`. Must be
 * a direct child of `DropdownMenuContent`.
 */
function DropdownMenuDrill({
  label,
  value,
  children,
  className,
}: {
  label: React.ReactNode
  /** Current value, under the label (e.g. "Todos"). */
  value?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  const drill = React.useContext(DrillContext)
  const expanded = drill.open === id
  if (!expanded) {
    return (
      <DropdownMenuPrimitive.Item
        data-slot="dropdown-menu-drill"
        className={cn(DRILL_ROW, className)}
        onSelect={(event) => {
          event.preventDefault()
          drill.setOpen(id)
        }}
      >
        <DrillLabel label={label} value={value} />
        <ChevronRightIcon className="text-muted-foreground" />
      </DropdownMenuPrimitive.Item>
    )
  }
  return (
    <div data-slot="dropdown-menu-drill" data-drill-open="" className={className}>
      <DropdownMenuPrimitive.Item
        className={DRILL_ROW}
        aria-expanded
        onSelect={(event) => {
          event.preventDefault()
          drill.setOpen(null)
        }}
      >
        <DrillLabel label={label} value={value} strong />
        <ChevronDownIcon className="text-muted-foreground" />
      </DropdownMenuPrimitive.Item>
      <DropdownMenuSeparator />
      {children}
    </div>
  )
}

function DropdownMenuGroup({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  /**
   * `highlight`: blue label and icon on the usual background, for the menu's
   * creation action (e.g. "Novo negócio…"), as in Notion.
   */
  variant?: 'default' | 'destructive' | 'highlight'
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item focus:bg-accent data-[variant=default]:focus:text-accent-foreground data-[variant=default]:focus:**:text-accent-foreground data-[variant=highlight]:text-blue-600 dark:data-[variant=highlight]:text-blue-400 data-[variant=highlight]:*:[svg]:text-current data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:*:[svg]:text-destructive relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        PHONE_ROW,
        className,
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  indicator = 'check',
  meta,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean
  /** `check` (blue check on the right, default) or `checkbox` (box on the left, for multi-select filters). */
  indicator?: 'check' | 'checkbox'
  /** Trailing muted text, e.g. the option's count. */
  meta?: React.ReactNode
}) {
  if (indicator === 'checkbox') {
    return (
      <DropdownMenuPrimitive.CheckboxItem
        data-slot="dropdown-menu-checkbox-item"
        className={cn(
          "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          PHONE_ROW,
          className,
        )}
        checked={checked}
        {...props}
      >
        {/* The Checkbox look itself, driven by the item's checked state. */}
        <span
          aria-hidden
          data-slot="dropdown-menu-checkbox-item-box"
          data-state={checked === true ? 'checked' : 'unchecked'}
          className={cn(CHECKBOX, 'flex items-center justify-center')}
        >
          <DropdownMenuPrimitive.ItemIndicator>
            <CheckIcon className="size-3.5" />
          </DropdownMenuPrimitive.ItemIndicator>
        </span>
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {meta === undefined ? null : (
          <span className="text-muted-foreground ml-4 text-xs tabular-nums">{meta}</span>
        )}
      </DropdownMenuPrimitive.CheckboxItem>
    )
  }
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        PHONE_CHECK_ROW,
        className,
      )}
      checked={checked}
      {...props}
    >
      <span
        className={cn(
          // The check in the interactive accent, as Claude's menus.
          'text-interactive pointer-events-none absolute right-2 flex items-center justify-center',
          PHONE_INDICATOR,
        )}
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        PHONE_CHECK_ROW,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          // The check in the interactive accent, as Claude's menus.
          'text-interactive pointer-events-none absolute right-2 flex items-center justify-center',
          PHONE_INDICATOR,
        )}
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        'text-muted-foreground px-1.5 py-1 text-xs font-medium data-inset:pl-7 max-md:px-3 max-md:pt-2 max-md:text-sm',
        className,
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('bg-border -mx-1 my-1 h-px max-md:mx-2 max-md:my-2', className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        'text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ml-auto text-xs tracking-widest max-md:hidden',
        className,
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  value,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean
  /** Current value, muted before the chevron (Claude's "Tipo  Qualquer ›"). */
  value?: React.ReactNode
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "focus:bg-accent data-[variant=default]:focus:text-accent-foreground data-[variant=default]:focus:**:text-accent-foreground data-[variant=highlight]:text-blue-600 dark:data-[variant=highlight]:text-blue-400 data-[variant=highlight]:*:[svg]:text-current data-open:bg-accent data-open:text-accent-foreground flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-inset:pl-7 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        PHONE_ROW,
        className,
      )}
      {...props}
    >
      {value === undefined ? (
        children
      ) : (
        // The label always fits on one line; the value gives way with an ellipsis.
        <span className="shrink-0 whitespace-nowrap">{children}</span>
      )}
      {value === undefined ? null : (
        <span
          data-slot="dropdown-menu-sub-trigger-value"
          className="text-muted-foreground ml-auto min-w-0 truncate pl-6"
        >
          {value}
        </span>
      )}
      <ChevronRightIcon
        className={cn('text-muted-foreground', value === undefined ? 'ml-auto' : 'ml-1')}
      />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

/**
 * Side menu of a `DropdownMenuSub`. It opens with a small gap from the parent
 * menu (as in the Claude app), its first row level with the trigger.
 */
function DropdownMenuSubContent({
  className,
  sideOffset = 8,
  alignOffset = -5,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      className={cn(
        'bg-popover text-popover-foreground ring-foreground/10 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 min-w-[96px] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-lg p-1 shadow-lg ring-1 duration-100',
        className,
      )}
      {...props}
    />
  )
}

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
}
