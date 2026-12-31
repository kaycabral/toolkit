'use client'

import { Search, X } from 'lucide-react'
import { Slot } from 'radix-ui'
import * as React from 'react'

import { isDirtyField } from '../hooks/use-autosave-form'
import { useIsMobile } from '../hooks/use-mobile'
import { useScrollStrip } from '../hooks/use-scroll-strip'
import { cn } from '../lib/cn'
import { MOBILE_SHEET_CONTENT } from '../lib/mobile-chrome'
import { normalizeSearch } from '../lib/search'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog'
import { FieldInfo, useDescribedBy } from './field'
import { InputGroup, InputGroupAddon, InputGroupInput } from './input-group'
import { ScrollArea } from './scroll-area'
import {
  MobileSettings,
  useMobileSectionTitle,
  type SettingsAbout,
  type SettingsDialogAccount,
} from './settings-dialog-mobile'
import type { SettingsSignOut, SettingsWorkspaces } from './settings-mobile-blocks'

/*
 * The settings modal in the Claude app's layout: a title bar, a filled search
 * box with a clear button over the section nav (grouped by dividers) and the
 * active section's content, built from `SettingsGroup` and `SettingsItem`
 * (label left, control right). The sections every app has (`AccountSettings`,
 * `ThemeSetting`) live in the DS; app-specific sections stay in the app.
 */

export type SettingsDialogSection<K extends string = string> = {
  key: K
  label: string
  /** Phones: the name in the home list and the app bar (e.g. "Perfil" for "Conta"). */
  mobileLabel?: string
  /** Decorative icon shown before the label (e.g. a lucide icon). */
  icon?: React.ComponentType<{ className?: string }>
  /** Shown on top of the content while this section is active. */
  description?: React.ReactNode
  /** Extra terms the search matches (what the section holds, synonyms). */
  keywords?: readonly string[]
  /** Sections sharing a group sit together; a divider separates groups. */
  group?: string
  /**
   * Phones: left out of the home list — the section is reached from the
   * `account` card (its `section`) instead, e.g. a workspace/unit switcher.
   */
  homeHidden?: boolean
}

export type SettingsDialogLabels = {
  /** Title of the modal. */
  title: string
  /** Accessible name of the section nav. */
  nav: string
  /** Accessible name of the search box. */
  search: string
  /** Short placeholder of the search box (the nav column is narrow). */
  searchPlaceholder: string
  /** Accessible name of the search's clear button. */
  clearSearch: string
  /** Shown in the nav when no section matches. */
  noResults: string
  /** Phones: the back button of a section. */
  back: string
  /** Phones: the close button. */
  close: string
  /** Phones: the (i) button with version and links. */
  about: string
  /** Phones: the theme tiles' heading and names. */
  appearance: string
  light: string
  dark: string
  system: string
}

const DEFAULT_LABELS: SettingsDialogLabels = {
  title: 'Configurações',
  nav: 'Seções de configuração',
  search: 'Buscar configurações',
  searchPlaceholder: 'Procurar',
  clearSearch: 'Limpar busca',
  noResults: 'Nada encontrado',
  back: 'Voltar',
  close: 'Fechar',
  about: 'Sobre',
  appearance: 'Aparência',
  light: 'Claro',
  dark: 'Escuro',
  system: 'Sistema',
}

export type SettingsDialogProps<K extends string = string> = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  sections: readonly SettingsDialogSection<K>[]
  /** Active section (controlled). Pair with `onValueChange`. */
  value?: K
  /** Initial section when uncontrolled. Defaults to the first section. */
  defaultValue?: K
  onValueChange?: (key: K) => void
  labels?: Partial<SettingsDialogLabels>
  /**
   * Phones: the identity card on top of the list (Claude-app style); with
   * `section`, tapping it opens that section (e.g. the profile).
   */
  account?: SettingsDialogAccount<K>
  /**
   * Phones: a second card under `account`, for the current workspace (e.g.
   * business · unit); with `section`, tapping it opens that section.
   */
  context?: SettingsDialogAccount<K>
  /** Phones: the (i) menu in the header — app version, policies, support. */
  about?: SettingsAbout
  /** Phones: the workspace switcher on top (replaces the `account` card). */
  workspaces?: SettingsWorkspaces
  /**
   * Phones: the theme tiles (Claro / Escuro / Sistema) right in the home, at
   * the end. Pass the key of the app's appearance section to drop it there.
   */
  appearance?: boolean | K
  /** Phones: "Sair" as the last row of the home. */
  signOut?: SettingsSignOut
  /** Phones: headings of the section groups, by `group` (else the group itself). */
  groupLabels?: Readonly<Record<string, string>>
  /** Content of the active section; apps switch on the value. */
  children?: React.ReactNode
  className?: string
}

/** Fades only the edges of the phone strip that hide sections (as in the DS). */
function fadeMask({ start, end }: { start: boolean; end: boolean }): string | undefined {
  if (!start && !end) return undefined
  const from = start ? 'transparent 0, black 1.5rem' : 'black 0'
  const to = end ? 'black calc(100% - 1.5rem), transparent 100%' : 'black 100%'
  return `linear-gradient(to right, ${from}, ${to})`
}

/** Light plural folding, so "conexão" finds "Conexões" and "regra" "Regras". */
function stem(word: string): string {
  return word.replace(/(oes|aes)$/, 'ao').replace(/(?<=.{3})s$/, '')
}

/** Each word normalized, plus its plural-folded form. */
const words = (text: string) =>
  normalizeSearch(text)
    .split(/[\s\-/]+/)
    .filter(Boolean)
    .flatMap((word) => [word, stem(word)])

/**
 * Sections where every word of the query starts some word of the label or
 * keywords (accents and plurals ignored).
 */
export function matchSections<K extends string>(
  sections: readonly SettingsDialogSection<K>[],
  query: string,
): readonly SettingsDialogSection<K>[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return sections
  return sections.filter((section) => {
    const haystack = words([section.label, ...(section.keywords ?? [])].join(' '))
    return terms.every((term) =>
      [term, stem(term)].some((form) => haystack.some((word) => word.startsWith(form))),
    )
  })
}

/**
 * Settings modal: a title bar, then the section nav (a column from `sm`, a
 * row on phones) under a search box, beside the active section's content.
 * Typing filters the nav by label and keywords; Enter opens the first match;
 * Escape (or the clear button) empties the search before closing.
 */
export function SettingsDialog<K extends string>({
  open,
  defaultOpen,
  onOpenChange,
  sections,
  value,
  defaultValue,
  onValueChange,
  labels: labelsProp,
  account,
  context,
  about,
  workspaces,
  appearance,
  signOut,
  groupLabels,
  children,
  className,
}: SettingsDialogProps<K>) {
  const isMobile = useIsMobile()
  // Phones push a section over the list; every opening starts at the list.
  const [mobileView, setMobileView] = React.useState<'list' | 'section'>('list')
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [inner, setInner] = React.useState<K | undefined>(defaultValue)
  const [query, setQuery] = React.useState('')
  const searchRef = React.useRef<HTMLInputElement>(null)
  const current = value ?? inner ?? sections[0]?.key
  const active = sections.find((s) => s.key === current)
  const visible = matchSections(sections, query)

  const select = (key: K) => {
    if (value === undefined) setInner(key)
    onValueChange?.(key)
  }

  if (isMobile) {
    return (
      <Dialog
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => {
          setMobileView('list')
          onOpenChange?.(next)
        }}
      >
        <DialogContent
          data-slot="settings-dialog"
          showCloseButton={false}
          className={cn(
            // A full-screen sheet under the status bar, rounded on top.
            MOBILE_SHEET_CONTENT,
            className,
          )}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => {
            if (isDirtyField(document.activeElement)) event.preventDefault()
          }}
        >
          <MobileSettings
            sections={
              typeof appearance === 'string'
                ? sections.filter((s) => s.key !== appearance)
                : sections
            }
            extras={{
              workspaces,
              signOut,
              groupLabels,
              appearance: appearance
                ? {
                    title: labels.appearance,
                    light: labels.light,
                    dark: labels.dark,
                    system: labels.system,
                  }
                : undefined,
            }}
            current={current}
            view={mobileView}
            onOpen={(key) => {
              select(key)
              setMobileView('section')
            }}
            onBack={() => setMobileView('list')}
            account={account}
            context={context}
            about={about}
            labels={labels}
          >
            {children}
          </MobileSettings>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="settings-dialog"
        className={cn(
          'flex h-[min(85vh,44rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl',
          className,
        )}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          // A field with an unsaved edit: this Escape undoes it (the field
          // handles that, e.g. `useAutosaveForm`), it does not close.
          if (isDirtyField(document.activeElement)) {
            event.preventDefault()
            return
          }
          // Clear the search first; a second Escape closes the dialog.
          if (query === '') return
          event.preventDefault()
          setQuery('')
        }}
      >
        <DialogHeader className="border-b px-4 py-3 pr-12 text-left">
          <DialogTitle className="text-base">{labels.title}</DialogTitle>
          <DialogDescription className="sr-only">{active?.label}</DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 grid-rows-[auto_1fr] sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-1">
          <div className="flex min-w-0 flex-col gap-2 border-b p-3 sm:border-r sm:border-b-0">
            <InputGroup className="bg-muted/70 dark:bg-muted/50 h-8 border-transparent shadow-none">
              <InputGroupAddon align="inline-start">
                <Search aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                ref={searchRef}
                type="search"
                value={query}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.search}
                className="[&::-webkit-search-cancel-button]:appearance-none"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  const first = visible[0]
                  if (event.key === 'Enter' && first !== undefined) {
                    event.preventDefault()
                    select(first.key)
                  }
                }}
              />
              {query === '' ? null : (
                <InputGroupAddon align="inline-end">
                  <button
                    type="button"
                    aria-label={labels.clearSearch}
                    onClick={() => {
                      setQuery('')
                      searchRef.current?.focus()
                    }}
                    className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex size-5 cursor-pointer items-center justify-center rounded-sm outline-none focus-visible:ring-2"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </InputGroupAddon>
              )}
            </InputGroup>
            <SettingsNav
              label={labels.nav}
              noResults={labels.noResults}
              sections={visible}
              current={current}
              onSelect={select}
            />
          </div>
          <ScrollArea className="min-h-0 [&_[data-slot=scroll-area-viewport]>div]:!block">
            <div
              role="region"
              aria-label={active?.label}
              data-slot="settings-dialog-content"
              className="grid gap-8 px-6 py-5"
            >
              {active?.description ? (
                <p className="text-muted-foreground -mb-4 text-sm">{active.description}</p>
              ) : null}
              {children}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function SettingsNav<K extends string>({
  label,
  noResults,
  sections,
  current,
  onSelect,
}: {
  label: string
  noResults: string
  sections: readonly SettingsDialogSection<K>[]
  current: K | undefined
  onSelect: (key: K) => void
}) {
  const ref = React.useRef<HTMLElement>(null)
  // Phones: the nav is a sideways strip; keep the active section in view and
  // fade only the edges that hide sections.
  const edges = useScrollStrip(ref, '[aria-current="page"]')
  return (
    <nav
      ref={ref}
      aria-label={label}
      data-slot="settings-dialog-nav"
      data-fade-start={edges.start || undefined}
      data-fade-end={edges.end || undefined}
      style={{ maskImage: fadeMask(edges) }}
      className="flex [scrollbar-width:none] gap-0.5 overflow-x-auto sm:flex-col sm:overflow-x-visible [&::-webkit-scrollbar]:hidden"
    >
      {sections.map(({ key, label: itemLabel, icon: Icon, group }, index) => (
        <React.Fragment key={key}>
          {index > 0 && group !== sections[index - 1]?.group ? (
            <span role="separator" className="bg-border mx-2.5 my-2 hidden h-px sm:block" />
          ) : null}
          <button
            type="button"
            onClick={() => onSelect(key)}
            aria-current={key === current ? 'page' : undefined}
            className="text-foreground/80 hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:text-foreground focus-visible:ring-ring/50 flex shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-3"
          >
            {Icon ? (
              <span aria-hidden className="flex shrink-0">
                <Icon className="size-4" />
              </span>
            ) : null}
            {itemLabel}
          </button>
        </React.Fragment>
      ))}
      {sections.length === 0 ? (
        <p role="status" className="text-muted-foreground px-2.5 py-1.5 text-sm">
          {noResults}
        </p>
      ) : null}
    </nav>
  )
}

// Phones: each group is an inset card, like iOS grouped lists (Claude app).
// `minmax(0,1fr)`, here and below: a long name truncates instead of widening the section.
const GROUP_BODY =
  'grid grid-cols-[minmax(0,1fr)] max-md:bg-sheet-raised max-md:rounded-2xl max-md:px-4'

/** A titled block of settings rows ("Perfil", "Geral"…). */
export function SettingsGroup({
  title,
  action,
  listLabel,
  children,
  className,
}: {
  title?: React.ReactNode
  /** Right of the title (e.g. a small button acting on the whole group). */
  action?: React.ReactNode
  /**
   * Makes the rows a list (`ul`, named by this label) — for a variable set of
   * items (accounts, units, rules). Render each row as `SettingsItem as="li"`.
   */
  listLabel?: string
  children?: React.ReactNode
  className?: string
}) {
  // Phones: the app bar already names the section, so a group titled the same
  // (the section's only "Perfil") drops its heading, as in the Claude app.
  const sectionTitle = useMobileSectionTitle()
  if (sectionTitle !== null && title === sectionTitle) title = undefined
  return (
    <section
      data-slot="settings-group"
      className={cn('grid grid-cols-[minmax(0,1fr)] gap-1', className)}
    >
      {title || action ? (
        <div className="flex min-h-8 items-center justify-between gap-4">
          {title ? (
            <h3 className="min-w-0 text-sm font-medium max-md:text-muted-foreground max-md:px-4 max-md:font-normal">
              {title}
            </h3>
          ) : (
            <span />
          )}
          {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      {listLabel === undefined ? (
        <div className={GROUP_BODY}>{children}</div>
      ) : (
        <ul aria-label={listLabel} className={GROUP_BODY}>
          {children}
        </ul>
      )}
    </section>
  )
}

/**
 * A block inside a `SettingsGroup` that is not a label/control row: a form
 * (`FieldGroup`), a notice, a list of checks. It takes a row's place — the
 * group's own inset, the row's vertical rhythm and divider — so apps never pad
 * it by hand.
 */
export function SettingsBlock({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<'div'> & {
  /** Styles its only child instead (e.g. the section's `<form>`). */
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : 'div'
  return (
    <Comp
      data-slot="settings-block"
      className={cn('flex flex-col gap-4 border-b py-4 last:border-b-0', className)}
      {...props}
    />
  )
}

/**
 * Stacks `SettingsGroup`s with the dialog's own gap between groups — for a
 * section that nests its groups (inside a tab, a form, a fragment).
 */
export function SettingsStack({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="settings-stack"
      className={cn('grid grid-cols-[minmax(0,1fr)] gap-8 max-md:gap-6', className)}
      {...props}
    />
  )
}

/** Muted text standing for a group with nothing to list ("Nenhuma regra ainda."). */
export function SettingsEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p data-slot="settings-empty" className="text-muted-foreground py-2.5 text-sm">
      {children}
    </p>
  )
}

/**
 * One setting: label (and description) on the left, its control on the right
 * — or, with `layout="stacked"`, a large control (a textarea) under them.
 * Inputs and select triggers in the control get the standard compact width.
 */
export function SettingsItem({
  label,
  description,
  info,
  leading,
  htmlFor,
  layout = 'inline',
  as: Row = 'div',
  children,
  className,
}: {
  label: React.ReactNode
  description?: React.ReactNode
  /**
   * Static explanation behind an info icon beside the label (instead of a
   * `description` under it); wired to the `htmlFor` control's aria-describedby.
   */
  info?: React.ReactNode
  /** Before the label: an icon or avatar identifying the row (e.g. a business). */
  leading?: React.ReactNode
  /** Id of the control: the label becomes its `<label>`. */
  htmlFor?: string
  layout?: 'inline' | 'stacked'
  /** `li` inside a `SettingsGroup listLabel`. */
  as?: 'div' | 'li'
  children?: React.ReactNode
  className?: string
}) {
  const stacked = layout === 'stacked'
  const infoId = `${React.useId()}-info`
  const hasInfo = info !== undefined && info !== null && info !== false
  useDescribedBy(htmlFor, infoId, hasInfo)
  const labelNode = htmlFor ? (
    <label htmlFor={htmlFor} className="text-sm max-md:text-base">
      {label}
    </label>
  ) : (
    <div className="text-sm max-md:text-base">{label}</div>
  )
  return (
    <Row
      data-slot="settings-item"
      data-layout={layout}
      className={cn(
        'flex min-h-12 gap-6 border-b py-2.5 last:border-b-0 max-md:min-h-14 max-md:gap-4',
        stacked ? 'flex-col gap-2' : 'items-center justify-between',
        // Phones (Claude app): a text field sits in the row itself, right after
        // a fixed label column ("Nome completo  Guardian"), with no box.
        // An icon or color picker is wider than the row: it goes under its label.
        !stacked &&
          'max-md:has-[[data-slot=icon-picker]]:flex-col max-md:has-[[data-slot=icon-picker]]:items-start max-md:has-[[data-slot=icon-picker]]:gap-2 max-md:has-[[data-slot=swatch-picker]]:flex-col max-md:has-[[data-slot=swatch-picker]]:items-start max-md:has-[[data-slot=swatch-picker]]:gap-2',
        !stacked &&
          'max-md:[&:has([data-slot=settings-item-control]_[data-slot=input])>:first-child]:w-32 max-md:[&:has([data-slot=settings-item-control]_[data-slot=input])>:first-child]:shrink-0',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {leading ? <span className="flex shrink-0">{leading}</span> : null}
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-0.5">
          {hasInfo ? (
            <div className="flex items-center gap-1">
              {labelNode}
              <FieldInfo id={infoId}>{info}</FieldInfo>
            </div>
          ) : (
            labelNode
          )}
          {description ? (
            <p className="text-muted-foreground text-sm leading-snug">{description}</p>
          ) : null}
        </div>
      </div>
      {children === undefined ? null : (
        <div
          data-slot="settings-item-control"
          className={cn(
            stacked
              ? 'grid'
              : cn(
                  // Controls (buttons, selects) keep their size; a lone text value (an
                  // e-mail) shrinks and truncates instead of pushing the row wider.
                  'flex shrink-0 items-center gap-2 [&:has(>span:only-child)]:min-w-0 [&:has(>span:only-child)]:shrink [&>span:only-child]:truncate [&_[data-slot=input]]:w-56 [&_[data-slot=select-trigger]]:w-56 max-md:[&_[data-slot=select-trigger]]:w-40',
                  'max-md:[&:has([data-slot=input])]:min-w-0 max-md:[&:has([data-slot=input])]:flex-1',
                  'max-md:[&_[data-slot=input]]:h-auto max-md:[&_[data-slot=input]]:w-full max-md:[&_[data-slot=input]]:rounded-none max-md:[&_[data-slot=input]]:border-0 max-md:[&_[data-slot=input]]:bg-transparent max-md:[&_[data-slot=input]]:px-0 max-md:[&_[data-slot=input]]:text-base max-md:[&_[data-slot=input]]:shadow-none max-md:[&_[data-slot=input]]:ring-0 max-md:dark:[&_[data-slot=input]]:bg-transparent',
                ),
          )}
        >
          {children}
        </div>
      )}
    </Row>
  )
}
