'use client'

import { Command as CommandPrimitive, defaultFilter } from 'cmdk'
import { SearchIcon, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import * as React from 'react'

import { useMobileState } from '../hooks/use-mobile'
import { cn } from '../lib/cn'
import { MOBILE_ROUND_BUTTON, MOBILE_SHEET_CONTENT } from '../lib/mobile-chrome'
import { normalizeSearch } from '../lib/search'
import { Dialog, DialogContent } from './dialog'

// Inside a phone `CommandDialog`: the input becomes a pill beside a round ✕
// and the list fills the sheet.
const PhoneSheetContext = React.createContext(false)

/** cmdk's ranking over accent-free text, so "configuracoes" finds "Configurações". */
function accentFreeFilter(value: string, search: string, keywords?: string[]): number {
  return defaultFilter(
    normalizeSearch(value),
    normalizeSearch(search),
    keywords?.map((k) => normalizeSearch(k)),
  )
}

/** Searchable list of actions (shadcn `command`, built on cmdk); accents never matter. */
function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      filter={accentFreeFilter}
      className={cn(
        'bg-popover text-popover-foreground flex size-full flex-col overflow-hidden rounded-xl',
        className,
      )}
      {...props}
    />
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  /** Accessible name of the ✕ that closes the phone sheet. */
  closeLabel?: string
}) {
  const phone = React.useContext(PhoneSheetContext)
  const { closeLabel = 'Fechar', ...inputProps } = props
  if (phone) {
    return (
      // Claude's phone search: the search pill and, aligned on its right,
      // the round ✕ that closes the sheet.
      <div data-slot="command-input-wrapper" className="flex shrink-0 items-center gap-2 px-4 py-2">
        <div className="bg-sheet-raised flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-4">
          <SearchIcon aria-hidden className="text-muted-foreground size-5 shrink-0" />
          <CommandPrimitive.Input
            data-slot="command-input"
            className={cn(
              'placeholder:text-muted-foreground flex h-full w-full min-w-0 bg-transparent text-base outline-none disabled:cursor-not-allowed disabled:opacity-50',
              className,
            )}
            {...inputProps}
          />
        </div>
        <DialogPrimitive.Close aria-label={closeLabel} className={MOBILE_ROUND_BUTTON}>
          <X aria-hidden />
        </DialogPrimitive.Close>
      </div>
    )
  }
  return (
    <div
      data-slot="command-input-wrapper"
      className="border-border flex h-12 items-center gap-2 border-b px-4"
    >
      <SearchIcon aria-hidden className="text-muted-foreground size-4 shrink-0" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          'placeholder:text-muted-foreground text-foreground text-(length:--text-input) flex h-full w-full bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...inputProps}
      />
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  const phone = React.useContext(PhoneSheetContext)
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        'scroll-py-2 overflow-x-hidden overflow-y-auto p-2',
        phone ? 'pb-safe min-h-0 flex-1 px-3' : 'max-h-[min(60dvh,26rem)]',
        className,
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn('text-muted-foreground py-8 text-center text-ui', className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        '[&_[cmdk-group-heading]]:text-muted-foreground overflow-hidden [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium',
        className,
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn('bg-border -mx-2 my-1 h-px', className)}
      {...props}
    />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const phone = React.useContext(PhoneSheetContext)
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex min-h-9 cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-ui outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        // Phones: native-size rows, as the drawer's.
        phone && "min-h-12 gap-3 rounded-xl px-3 text-base [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  )
}

/** Right-aligned shortcut hint inside a CommandItem. */
function CommandShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  // Keyboard hints mean nothing on a touch screen: phones never show them, and
  // on desktop they appear only while the row is hovered.
  const phone = React.useContext(PhoneSheetContext)
  if (phone) return null
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        'text-muted-foreground ml-auto text-xs tracking-widest opacity-0 transition-opacity group-hover/command-item:opacity-100',
        className,
      )}
      {...props}
    />
  )
}

/** Footer row with keyboard hints (↑↓ navegar · ↵ abrir · Esc fechar). */
function CommandFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        'border-border text-muted-foreground flex h-10 items-center gap-4 border-t px-4 text-xs',
        className,
      )}
      {...props}
    />
  )
}

type CommandDialogProps = React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  /** Props for the inner Command (e.g. `filter`, `shouldFilter`). */
  commandProps?: React.ComponentProps<typeof CommandPrimitive>
  children: React.ReactNode
}

/**
 * Global ⌘K palette: Command inside a centered dialog. On phones a full sheet
 * (the DS modal): the search pill on top with the round ✕ on its right, and
 * the results filling the rest.
 */
function CommandDialog({
  title = 'Paleta de comandos',
  description = 'Busque uma ação ou página',
  className,
  commandProps,
  children,
  ...props
}: CommandDialogProps) {
  const phone = useMobileState() === true
  return (
    <Dialog {...props}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className={cn(
          phone
            ? MOBILE_SHEET_CONTENT
            : 'top-[15dvh] translate-y-0 gap-0 overflow-hidden p-0 shadow-lg sm:max-w-xl',
          className,
        )}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
        <PhoneSheetContext.Provider value={phone}>
          <Command
            {...commandProps}
            className={cn(
              phone && 'bg-sheet min-h-0 flex-1 rounded-none pt-2',
              commandProps?.className,
            )}
          >
            {children}
          </Command>
        </PhoneSheetContext.Provider>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Toggles `open` on ⌘K / Ctrl+K. Returns `[open, setOpen]` for CommandDialog.
 */
function useCommandShortcut(key = 'k'): [boolean, React.Dispatch<React.SetStateAction<boolean>>] {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [key])
  return [open, setOpen]
}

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
}
